
const API_URL = "http://localhost:8080/api/resources";
const AZURE_API_URL = "http://localhost:8080/api/azure/resources";

// Safely display text in HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Create the Azure section without changing your existing HTML
function createAzureSection() {
    if (document.getElementById("azureResourceSection")) return;

    const resourceList = document.getElementById("resourceList");
    if (!resourceList || !resourceList.parentElement) return;

    const section = document.createElement("section");
    section.id = "azureResourceSection";
    section.style.margin = "30px 0";
    section.style.padding = "20px";
    section.style.borderRadius = "12px";
    section.style.background = "#f0f6ff";

    section.innerHTML = `
        <h2>Microsoft Azure Resources</h2>
        <p>Live resources retrieved from your Azure resource group: SUNRAIL-RG</p>
        <button type="button" id="refreshAzureButton">
            Refresh Azure Resources
        </button>
        <div id="azureResourceList" style="margin-top:20px;">
            Loading Azure resources...
        </div>
    `;

    resourceList.parentElement.insertBefore(section, resourceList);

    document.getElementById("refreshAzureButton")
        .addEventListener("click", loadAzureResources);
}

// Load actual Azure resources
async function loadAzureResources() {
    const azureList = document.getElementById("azureResourceList");

    if (!azureList) return;

    azureList.textContent = "Connecting to Microsoft Azure...";

    try {
        const response = await fetch(AZURE_API_URL);

        if (!response.ok) {
            throw new Error("Unable to retrieve Azure resources");
        }

        const resources = await response.json();

        if (!Array.isArray(resources)) {
            throw new Error("Unexpected Azure API response");
        }

        if (resources.length === 0) {
            azureList.innerHTML = `
                <p><strong>No Azure resources found.</strong></p>
                <p>Your SUNRAIL-RG resource group is currently empty.
                This is not an error.</p>
            `;
            return;
        }

        azureList.innerHTML = resources.map(resource => `
            <div class="resource-item" style="
                background:white;
                padding:15px;
                margin-bottom:12px;
                border-radius:8px;
                border:1px solid #d5e2f2;
            ">
                <h3>${escapeHTML(resource.name)}</h3>
                <p><strong>Resource Type:</strong>
                    ${escapeHTML(resource.type)}</p>
                <p><strong>Azure Region:</strong>
                    ${escapeHTML(resource.location)}</p>
                <p><strong>Resource ID:</strong>
                    ${escapeHTML(resource.id)}</p>
                <p><strong>Source:</strong> Microsoft Azure</p>
            </div>
        `).join("");

    } catch (error) {
        azureList.textContent =
            "Unable to load Azure resources. Check that the SUNRAIL backend is running and Azure authentication is available.";

        console.error("Azure API error:", error);
    }
}

// Load MySQL demonstration resources
async function loadResources() {
    const resourceList = document.getElementById("resourceList");

    if (!resourceList) return;

    resourceList.innerHTML = "Loading local resources...";

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load local resources");
        }

        const resources = await response.json();

        document.getElementById("totalResources").textContent =
            resources.length;

        const runningCount = resources.filter(
            resource => resource.status?.toLowerCase() === "running"
        ).length;

        document.getElementById("runningResources").textContent =
            runningCount;

        const totalCost = resources.reduce(
            (total, resource) =>
                total + (Number(resource.monthlyCost) || 0),
            0
        );

        document.getElementById("totalMonthlyCost").textContent =
            "₹" + totalCost.toLocaleString("en-IN");

        if (resources.length === 0) {
            resourceList.innerHTML = "<p>No local demonstration records found.</p>";
            return;
        }

        resourceList.innerHTML = resources.map(resource => `
            <div class="resource-item">
                <h3>${escapeHTML(resource.resourceName)}</h3>

                <p><strong>Type:</strong>
                    ${escapeHTML(resource.resourceType)}</p>

                <p><strong>Region:</strong>
                    ${escapeHTML(resource.region)}</p>

                <p><strong>Status:</strong>
                    ${escapeHTML(resource.status)}</p>

                <p><strong>Monthly Cost:</strong>
                    ₹${Number(resource.monthlyCost || 0).toLocaleString("en-IN")}
                </p>

                <p><small>Source: Local MySQL demonstration data</small></p>

                <button type="button"
                    onclick="editResource(${Number(resource.id)})">
                    Edit
                </button>

                <button type="button"
                    onclick="deleteResource(${Number(resource.id)})">
                    Delete
                </button>
            </div>
        `).join("");

    } catch (error) {
        resourceList.textContent =
            "Unable to connect to SUNRAIL backend. Check whether Spring Boot is running.";

        console.error(error);
    }
}

// Add a new local resource
async function addResource(event) {
    event.preventDefault();

    const resourceForm = document.getElementById("resourceForm");

    const newResource = {
        resourceName: document.getElementById("resourceName").value,
        resourceType: document.getElementById("resourceType").value,
        region: document.getElementById("region").value,
        status: document.getElementById("status").value,
        monthlyCost: Number(document.getElementById("monthlyCost").value)
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newResource)
        });

        if (!response.ok) {
            throw new Error("Unable to add resource");
        }

        alert("Cloud resource added successfully!");

        resourceForm.reset();
        await loadResources();

    } catch (error) {
        alert("Unable to add resource. Please check the backend.");
        console.error(error);
    }
}

// Edit a local resource
async function editResource(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Unable to find resource");
        }

        const resource = await response.json();

        const resourceName = prompt("Enter resource name:", resource.resourceName);
        if (resourceName === null) return;

        const resourceType = prompt("Enter resource type:", resource.resourceType);
        if (resourceType === null) return;

        const region = prompt("Enter Azure region:", resource.region);
        if (region === null) return;

        const status = prompt("Enter status (Running or Stopped):", resource.status);
        if (status === null) return;

        const monthlyCost = prompt("Enter monthly cost:", resource.monthlyCost);
        if (monthlyCost === null) return;

        if (
            !resourceName.trim() ||
            !resourceType.trim() ||
            !region.trim() ||
            !["running", "stopped"].includes(status.trim().toLowerCase()) ||
            monthlyCost.trim() === "" ||
            !Number.isFinite(Number(monthlyCost)) ||
            Number(monthlyCost) < 0
        ) {
            alert("Please enter valid resource details.");
            return;
        }

        const updatedResource = {
            resourceName: resourceName.trim(),
            resourceType: resourceType.trim(),
            region: region.trim(),
            status: status.trim(),
            monthlyCost: Number(monthlyCost)
        };

        const updateResponse = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedResource)
        });

        if (!updateResponse.ok) {
            throw new Error("Unable to update resource");
        }

        alert("Cloud resource updated successfully!");
        await loadResources();

    } catch (error) {
        alert("Unable to update resource. Please check the backend.");
        console.error(error);
    }
}

// Delete a local resource
async function deleteResource(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this local demonstration record?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete resource");
        }

        alert("Cloud resource deleted successfully!");
        await loadResources();

    } catch (error) {
        alert("Unable to delete resource. Please check the backend.");
        console.error(error);
    }
}

// Initialize dashboard
document.addEventListener("DOMContentLoaded", function () {
    createAzureSection();
    loadResources();
    loadAzureResources();

    const resourceForm = document.getElementById("resourceForm");

    if (resourceForm) {
        resourceForm.addEventListener("submit", addResource);
    }
});
