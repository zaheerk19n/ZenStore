package com.zenstore;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

// UserDetailsServiceAutoConfiguration excluded: we authenticate through our own AuthService,
// so Spring's default in-memory user (with a generated password in the logs) is not wanted.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class ZenstoreApplication {
    public static void main(String[] args) {
        SpringApplication.run(ZenstoreApplication.class, args);
    }
}
