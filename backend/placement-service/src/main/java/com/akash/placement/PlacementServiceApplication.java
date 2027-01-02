package com.akash.placement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.kafka.annotation.EnableKafka;

@SpringBootApplication
@EnableKafka
public class PlacementServiceApplication { 

	public static void main(String[] args) {
		SpringApplication.run(PlacementServiceApplication.class, args);
	}
}