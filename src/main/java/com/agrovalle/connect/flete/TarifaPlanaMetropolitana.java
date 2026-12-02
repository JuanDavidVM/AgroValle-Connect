package com.agrovalle.connect.flete;

import java.math.BigDecimal;
import java.math.RoundingMode;
import org.springframework.stereotype.Component;

/**
 * Zona metropolitana: tarifa plana hasta una tonelada y un valor marginal bajo por kilo adicional.
 * El trayecto es corto y por via principal, asi que el costo lo domina el viaje y no el peso.
 */
@Component
public class TarifaPlanaMetropolitana implements EstrategiaFlete {

    static final BigDecimal TARIFA_PLANA = new BigDecimal("90000");
    static final BigDecimal KILOS_INCLUIDOS = new BigDecimal("1000");
    static final BigDecimal VALOR_KILO_ADICIONAL = new BigDecimal("60");

    @Override
    public ZonaDespacho zona() {
        return ZonaDespacho.METROPOLITANA;
    }

    @Override
    public BigDecimal calcular(BigDecimal pesoKg) {
        BigDecimal excedente = pesoKg.subtract(KILOS_INCLUIDOS).max(BigDecimal.ZERO);
        return TARIFA_PLANA.add(excedente.multiply(VALOR_KILO_ADICIONAL)).setScale(2, RoundingMode.HALF_UP);
    }
}
