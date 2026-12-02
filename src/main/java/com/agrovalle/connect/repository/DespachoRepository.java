package com.agrovalle.connect.repository;

import com.agrovalle.connect.model.Despacho;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DespachoRepository extends JpaRepository<Despacho, Long> {

    boolean existsByOrdenId(Long ordenId);
}
