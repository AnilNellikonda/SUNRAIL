
package com.sunrail.service;

import com.azure.core.credential.TokenCredential;
import com.azure.core.management.AzureEnvironment;
import com.azure.core.management.profile.AzureProfile;
import com.azure.resourcemanager.AzureResourceManager;
import com.azure.resourcemanager.resources.models.GenericResource;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AzureResourceService {

    private final AzureResourceManager azure;
    private final String resourceGroup;

    public AzureResourceService(
            TokenCredential credential,
            @Value("${azure.tenant-id}") String tenantId,
            @Value("${azure.subscription-id}") String subscriptionId,
            @Value("${azure.resource-group}") String resourceGroup) {

        AzureProfile profile = new AzureProfile(
                tenantId,
                subscriptionId,
                AzureEnvironment.AZURE
        );

        this.azure = AzureResourceManager
                .authenticate(credential, profile)
                .withSubscription(subscriptionId);

        this.resourceGroup = resourceGroup;
    }

    public List<Map<String, String>> getAzureResources() {

        List<Map<String, String>> resourceList = new ArrayList<>();

        for (GenericResource resource :
                azure.genericResources().listByResourceGroup(resourceGroup)) {

            Map<String, String> resourceData = new LinkedHashMap<>();

            resourceData.put("id", resource.id());
            resourceData.put("name", resource.name());
            resourceData.put("type", resource.type());
            resourceData.put("location", resource.regionName());

            resourceList.add(resourceData);
        }

        return resourceList;
    }
}
