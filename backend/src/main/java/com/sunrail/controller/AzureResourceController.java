 
package com.sunrail.controller;

import com.sunrail.service.AzureResourceService;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/azure")
@CrossOrigin(origins = "*")
public class AzureResourceController {

    private final AzureResourceService azureResourceService;

    public AzureResourceController(
            AzureResourceService azureResourceService) {
        this.azureResourceService = azureResourceService;
    }

    @GetMapping("/resources")
    public List<Map<String, String>> getAzureResources() {
        return azureResourceService.getAzureResources();
    }
}
