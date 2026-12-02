package com.agrovalle.connect.flete;

import java.math.BigDecimal;
import java.math.RoundingMode;
import org.springframework.stereotype.Component;

/**
 * Zona regional: cargo fijo de salida mas un valor proporcional al peso. En trayectos largos por
 * via primaria el peso pesa tanto como el viaje.
 */
@Component
public class TarifaPorPesoRegional implements EstrategiaFlete {

    static final BigDecimal CARGO_FIJO = new BigDecimal("150000");
    static final BigDecimal VALOR_KILO = new BigDecimal("180");

    @Override
    public ZonaDespacho zona() {
        return ZonaDespacho.REGIONAL;
    }

    @Override
    public BigDecimal calcular(BigDecimal pesoKg) {
        return CARGO_FIJO.add(pesoKg.multiply(VALOR_KILO)).setScale(2, RoundingMode.HALF_UP);
    }
}
