package com.agrovalle.connect.model;

import com.agrovalle.connect.flete.ZonaDespacho;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * HU-14: despacho programado de una orden alistada, con el flete calculado al programarlo.
 */
@Entity
@Table(name = "despachos")
public class Despacho {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_despacho")
    private Long id;

    @Column(name = "fecha_despacho", nullable = false)
    private LocalDate fechaDespacho;

    @Column(name = "direccion_destino", nullable = false, length = 200)
    private String direccionDestino;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoDespacho estado;

    @OneToOne(optional = false)
    @JoinColumn(name = "id_orden", nullable = false, unique = true)
    private Orden orden;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_municipio_origen", nullable = false)
    private Municipio municipioOrigen;

    @Column(name = "peso_kg", nullable = false, precision = 10, scale = 2)
    private BigDecimal pesoKg;

    @Enumerated(EnumType.STRING)
    @Column(name = "zona_flete", nullable = false, length = 20)
    private ZonaDespacho zonaFlete;

    @Column(name = "estrategia_flete", nullable = false, length = 40)
    private String estrategiaFlete;

    @Column(name = "valor_flete", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorFlete;

    @Column(name = "fecha_programacion", nullable = false, updatable = false)
    private LocalDateTime fechaProgramacion;

    @PrePersist
    void antesDePersistir() {
        this.fechaProgramacion = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public LocalDate getFechaDespacho() {
        return fechaDespacho;
    }

    public void setFechaDespacho(LocalDate fechaDespacho) {
        this.fechaDespacho = fechaDespacho;
    }

    public String getDireccionDestino() {
        return direccionDestino;
    }

    public void setDireccionDestino(String direccionDestino) {
        this.direccionDestino = direccionDestino;
    }

    public EstadoDespacho getEstado() {
        return estado;
    }

    public void setEstado(EstadoDespacho estado) {
        this.estado = estado;
    }

    public Orden getOrden() {
        return orden;
    }

    public void setOrden(Orden orden) {
        this.orden = orden;
    }

    public Municipio getMunicipioOrigen() {
        return municipioOrigen;
    }

    public void setMunicipioOrigen(Municipio municipioOrigen) {
        this.municipioOrigen = municipioOrigen;
    }

    public BigDecimal getPesoKg() {
        return pesoKg;
    }

    public void setPesoKg(BigDecimal pesoKg) {
        this.pesoKg = pesoKg;
    }

    public ZonaDespacho getZonaFlete() {
        return zonaFlete;
    }

    public void setZonaFlete(ZonaDespacho zonaFlete) {
        this.zonaFlete = zonaFlete;
    }

    public String getEstrategiaFlete() {
        return estrategiaFlete;
    }

    public void setEstrategiaFlete(String estrategiaFlete) {
        this.estrategiaFlete = estrategiaFlete;
    }

    public BigDecimal getValorFlete() {
        return valorFlete;
    }

    public void setValorFlete(BigDecimal valorFlete) {
        this.valorFlete = valorFlete;
    }

    public LocalDateTime getFechaProgramacion() {
        return fechaProgramacion;
    }
}
