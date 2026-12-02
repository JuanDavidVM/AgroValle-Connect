package com.agrovalle.connect.repository;

import com.agrovalle.connect.model.DetalleOrden;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DetalleOrdenRepository extends JpaRepository<DetalleOrden, Long> {

    /**
     * Lineas de las ordenes emitidas desde el instante indicado, con su producto cargado.
     *
     * @param desde inicio de la ventana de tiempo
     * @return las lineas de orden dentro de la ventana
     */
    @Query("select d from DetalleOrden d join fetch d.producto where d.orden.fechaCreacion >= :desde")
    List<DetalleOrden> findEmitidosDesde(@Param("desde") LocalDateTime desde);
}
