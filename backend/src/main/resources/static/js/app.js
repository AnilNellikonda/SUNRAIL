 
const API_URL = "http://localhost:8080/api/resources";

// Load and display all cloud resources
async function loadResources() {
    const resourceList = document.getElementById("resourceList");

    resourceList.innerHTML = "Loading resources...";

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load cloud resources");
        }

        const resources = await response.json();

        // Dashboard summary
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

        // Display resources
        if (resources.length === 0) {
            resourceList.innerHTML = "<p>No cloud resources found.</p>";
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

                <button type="button"
                    onclick="editResource(${resource.id})">
                    Edit
                </button>

                <button type="button"
                    onclick="deleteResource(${resource.id})">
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

// Prevent HTML injection
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Add a new cloud resource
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

// Edit an existing cloud resource
async function editResource(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Unable to find resource");
        }

        const resource = await response.json();

        const resourceName = prompt(
            "Enter resource name:",
            resource.resourceName
        );

        if (resourceName === null) return;

        const resourceType = prompt(
            "Enter resource type:",
            resource.resourceType
        );

        if (resourceType === null) return;

        const region = prompt(
            "Enter Azure region:",
            resource.region
        );

        if (region === null) return;

        const status = prompt(
            "Enter status (Running or Stopped):",
            resource.status
        );

        if (status === null) return;

        const monthlyCost = prompt(
            "Enter monthly cost:",
            resource.monthlyCost
        );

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

// Delete a cloud resource
async function deleteResource(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this cloud resource?"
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

// Set up dashboard when page loads
document.addEventListener("DOMContentLoaded", function () {
    loadResources();

    const resourceForm = document.getElementById("resourceForm");

    if (resourceForm) {
        resourceForm.addEventListener("submit", addResource);
    }
});
