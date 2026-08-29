package com.badmiops.badmiops_be.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI badmiOpsOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("BadmiOps API Documentation")
                        .description("RESTful APIs phục vụ quản lý buổi đánh cầu lông, sân bãi, kho cầu và chi phí.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("BadmiOps Team"))
                        .license(new License()
                                .name("Apache 2.0")
                                .url("http://springdoc.org")));
    }
}