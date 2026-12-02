package com.agrovalle.connect.flete;

import java.math.BigDecimal;
import java.math.RoundingMode;
import org.springframework.stereotype.Component;

/**
 * Zona de cordillera: cargo fijo y valor por kilo mas altos, con un recargo porcentual por los
 * tramos de via terciaria, que exigen vehiculos mas pequenos y tiempos de viaje mayores.
 */
@Component
public class TarifaCordillera implements EstrategiaFlete {

    static final BigDecimal CARGO_FIJO = new BigDecimal("200000");
    static final BigDecimal VALOR_KILO = new BigDecimal("250");
    static final BigDecimal FACTOR_VIA_TERCIARIA = new BigDecimal("1.20");

    @Override
    public ZonaDespacho zona() {
        return ZonaDespacho.CORDILLERA;
    }

    @Override
    public BigDecimal calcular(BigDecimal pesoKg) {
        return CARGO_FIJO.add(pesoKg.multiply(VALOR_KILO))
                .multiply(FACTOR_VIA_TERCIARIA)
                .setScale(2, RoundingMode.HALF_UP);
    }
}
