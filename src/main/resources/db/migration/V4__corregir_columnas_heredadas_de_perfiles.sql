-- =============================================================================================
-- V4 - Retirar las columnas heredadas de agricultores y compradores_comerciales
--
-- Ambas entidades heredan de PerfilUsuario. Una version anterior de esa clase mapeaba la clave
-- primaria como "id", la relacion con el usuario como "usuario_id" y el municipio como texto en
-- "municipio". Cuando el mapeo paso a id_agricultor / id_comprador, id_usuario e id_municipio,
-- ddl-auto=update agrego las columnas nuevas pero nunca borro las viejas. En Supabase quedo asi:
--
--   * La clave primaria seguia en "id"; id_agricultor e id_comprador no eran ni unicas.
--   * "usuario_id" y "municipio" eran NOT NULL y la entidad ya no las escribe: todo INSERT de un
--     agricultor o de un comprador fallaba por NOT NULL y la API respondia 409.
--   * fincas, ordenes, reservas y carritos apuntaban con clave foranea a la columna "id" vieja,
--     mientras la aplicacion escribe ahi valores de id_agricultor / id_comprador.
--
-- Hibernate validate no lo detecto porque solo comprueba que existan las columnas mapeadas, no que
-- sobren otras. Las pruebas no lo vieron porque corren sobre H2, construido desde las entidades.
--
-- La migracion es condicional: sobre una base creada desde V1, que ya tiene el esquema correcto,
-- no hace nada. Si alguna de las dos tablas tuviera filas se detiene en lugar de adivinar como
-- reconciliar dos columnas de identidad distintas; al escribirse, ambas estaban vacias.
-- =============================================================================================

DO $$
DECLARE
    tabla         TEXT;
    columna_nueva TEXT;
    filas         BIGINT;
    restriccion   RECORD;
BEGIN
    FOREACH tabla IN ARRAY ARRAY['agricultores', 'compradores_comerciales'] LOOP
        columna_nueva := CASE tabla WHEN 'agricultores' THEN 'id_agricultor' ELSE 'id_comprador' END;

        IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                       WHERE table_schema = 'public' AND table_name = tabla AND column_name = 'id') THEN
            RAISE NOTICE 'La tabla % no tiene columnas heredadas; no hay nada que corregir.', tabla;
            CONTINUE;
        END IF;

        EXECUTE format('SELECT count(*) FROM public.%I', tabla) INTO filas;
        IF filas > 0 THEN
            RAISE EXCEPTION 'La tabla % tiene % filas: revise a mano como reconciliar id con %.',
                            tabla, filas, columna_nueva;
        END IF;

        -- 1. Claves foraneas de otras tablas hacia esta. Se recrean abajo sobre la columna nueva.
        FOR restriccion IN
            SELECT con.conname AS nombre, cls.relname AS origen
            FROM pg_constraint con
            JOIN pg_class cls ON cls.oid = con.conrelid
            WHERE con.contype = 'f'
              AND con.confrelid = format('public.%I', tabla)::regclass
        LOOP
            EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT %I', restriccion.origen, restriccion.nombre);
            RAISE NOTICE 'Retirada la clave foranea %.% hacia %', restriccion.origen, restriccion.nombre, tabla;
        END LOOP;

        -- 2. Clave primaria y unicidades montadas sobre las columnas heredadas.
        FOR restriccion IN
            SELECT DISTINCT con.conname AS nombre
            FROM pg_constraint con
            JOIN pg_attribute att ON att.attrelid = con.conrelid AND att.attnum = ANY (con.conkey)
            WHERE con.conrelid = format('public.%I', tabla)::regclass
              AND con.contype IN ('p', 'u')
              AND att.attname IN ('id', 'usuario_id', 'municipio')
        LOOP
            EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT %I', tabla, restriccion.nombre);
        END LOOP;

        -- 3. Columnas heredadas. Al caer "id" cae tambien la secuencia de identidad que le pertenece.
        EXECUTE format('ALTER TABLE public.%I DROP COLUMN IF EXISTS id, '
                       'DROP COLUMN IF EXISTS usuario_id, DROP COLUMN IF EXISTS municipio', tabla);

        -- 4. La clave primaria pasa a la columna que la entidad usa.
        EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I PRIMARY KEY (%I)',
                       tabla, tabla || '_pkey', columna_nueva);
        RAISE NOTICE 'La tabla % queda con clave primaria en %.', tabla, columna_nueva;
    END LOOP;
END $$;

-- Claves foraneas hacia los perfiles, con los nombres de V1. Solo se crean si falta la relacion,
-- de modo que en una base construida desde V1 este bloque tampoco cambia nada.
DO $$
DECLARE
    fk RECORD;
BEGIN
    FOR fk IN
        SELECT * FROM (VALUES
            ('fincas',   'id_agricultor', 'agricultores',            'id_agricultor', 'fk_fincas_agricultor'),
            ('ordenes',  'id_agricultor', 'agricultores',            'id_agricultor', 'fk_ordenes_agricultor'),
            ('ordenes',  'id_comprador',  'compradores_comerciales', 'id_comprador',  'fk_ordenes_comprador'),
            ('reservas', 'id_comprador',  'compradores_comerciales', 'id_comprador',  'fk_reservas_comprador'),
            ('carritos', 'id_comprador',  'compradores_comerciales', 'id_comprador',  'fk_carritos_comprador')
        ) AS v (origen, columna, destino, columna_destino, nombre)
    LOOP
        IF NOT EXISTS (SELECT 1 FROM pg_constraint
                       WHERE contype = 'f'
                         AND conrelid = format('public.%I', fk.origen)::regclass
                         AND confrelid = format('public.%I', fk.destino)::regclass) THEN
            EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES public.%I (%I)',
                           fk.origen, fk.nombre, fk.columna, fk.destino, fk.columna_destino);
            RAISE NOTICE 'Creada la clave foranea %', fk.nombre;
        END IF;
    END LOOP;
END $$;
