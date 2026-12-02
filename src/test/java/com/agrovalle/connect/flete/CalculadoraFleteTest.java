package com.agrovalle.connect.flete;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;

/**
 * HU-14: patron Strategy de fletes. Cada estrategia tiene su formula y el contexto elige la que
 * corresponde a la zona del municipio de origen.
 */
class CalculadoraFleteTest {

    private final CalculadoraFlete calculadora = new CalculadoraFlete(new ZonificacionValle(),
            List.of(new TarifaPlanaMetropolitana(), new TarifaPorPesoRegional(), new TarifaCordillera()));

    private static BigDecimal kg(String valor) {
        return new BigDecimal(valor);
    }

    @Test
    void metropolitana_cobraTarifaPlanaHastaUnaTonelada() {
        EstrategiaFlete tarifa = new TarifaPlanaMetropolitana();
        assertEquals(new BigDecimal("90000.00"), tarifa.calcular(kg("10")));
        assertEquals(new BigDecimal("90000.00"), tarifa.calcular(kg("1000")));
        assertEquals(new BigDecimal("120000.00"), tarifa.calcular(kg("1500")));
    }

    @Test
    void regional_cobraCargoFijoMasValorPorKilo() {
        assertEquals(new BigDecimal("168000.00"), new TarifaPorPesoRegional().calcular(kg("100")));
    }

    @Test
    void cordillera_aplicaRecargoPorViaTerciaria() {
        // (200.000 + 250 x 100) x 1,20
        assertEquals(new BigDecimal("270000.00"), new TarifaCordillera().calcular(kg("100")));
    }

    @Test
    void cotizar_eligeLaEstrategiaSegunElMunicipio() {
        assertEquals(ZonaDespacho.METROPOLITANA, calculadora.cotizar("Palmira", kg("100")).zona());
        assertEquals("TarifaPlanaMetropolitana", calculadora.cotizar("Palmira", kg("100")).estrategia());
        assertEquals(ZonaDespacho.REGIONAL, calculadora.cotizar("Tuluá", kg("100")).zona());
        assertEquals(ZonaDespacho.CORDILLERA, calculadora.cotizar("Dagua", kg("100")).zona());
    }

    @Test
    void cotizar_mismoPesoDistintoMunicipio_daValoresDistintos() {
        assertEquals(new BigDecimal("90000.00"), calculadora.cotizar("Cali", kg("100")).valorCop());
        assertEquals(new BigDecimal("168000.00"), calculadora.cotizar("Buga", kg("100")).valorCop());
        assertEquals(new BigDecimal("270000.00"), calculadora.cotizar("Caicedonia", kg("100")).valorCop());
    }

    @Test
    void zonificacion_ignoraTildesYMayusculas() {
        ZonificacionValle zonas = new ZonificacionValle();
        assertEquals(ZonaDespacho.METROPOLITANA, zonas.zonaDe("JAMUNDÍ"));
        assertEquals(ZonaDespacho.CORDILLERA, zonas.zonaDe("  el águila "));
        assertEquals(ZonaDespacho.REGIONAL, zonas.zonaDe("Zarzal"));
    }

    @Test
    void contexto_sinEstrategiaParaUnaZona_noArranca() {
        List<EstrategiaFlete> incompletas = List.of(new TarifaPlanaMetropolitana(), new TarifaPorPesoRegional());
        assertThrows(IllegalStateException.class, () -> new CalculadoraFlete(new ZonificacionValle(), incompletas));
    }

    @Test
    void contexto_dosEstrategiasParaLaMismaZona_noArranca() {
        List<EstrategiaFlete> repetidas = List.of(new TarifaPlanaMetropolitana(), new TarifaPlanaMetropolitana(),
                new TarifaPorPesoRegional(), new TarifaCordillera());
        assertThrows(IllegalStateException.class, () -> new CalculadoraFlete(new ZonificacionValle(), repetidas));
    }
}
