package com.railseat;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class RailSeatApplication {

    public static void main(String[] args) {
        SpringApplication.run(RailSeatApplication.class, args);
    }
}
