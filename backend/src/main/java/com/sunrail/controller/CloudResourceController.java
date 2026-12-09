
package com.sunrail.controller;

import com.sunrail.entity.CloudResource;
import com.sunrail.repository.CloudResourceRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/resources")
@CrossOrigin(origins = "*")
public class CloudResourceController {

    private final CloudResourceRepository repository;

    public CloudResourceController(CloudResourceRepository repository) {
        this.repository = repository;
    }

    // Get all cloud resources
    @GetMapping
    public List<CloudResource> getAllResources() {
        return repository.findAll();
    }

    // Get resource by ID
    @GetMapping("/{id}")
    public ResponseEntity<CloudResource> getResourceById(
            @PathVariable Long id) {

        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Add a new cloud resource
    @PostMapping
    public CloudResource createResource(
            @RequestBody CloudResource resource) {

        return repository.save(resource);
    }

    // Update an existing cloud resource
    @PutMapping("/{id}")
    public ResponseEntity<CloudResource> updateResource(
            @PathVariable Long id,
            @RequestBody CloudResource updatedResource) {

        return repository.findById(id).map(resource -> {

            resource.setResourceName(updatedResource.getResourceName());
            resource.setResourceType(updatedResource.getResourceType());
            resource.setRegion(updatedResource.getRegion());
            resource.setStatus(updatedResource.getStatus());
            resource.setMonthlyCost(updatedResource.getMonthlyCost());

            return ResponseEntity.ok(repository.save(resource));

        }).orElse(ResponseEntity.notFound().build());
    }

    // Delete a cloud resource
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteResource(@PathVariable Long id) {

        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
