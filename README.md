# SUNRAIL – Azure Cloud Infrastructure Management (IaaS)

SUNRAIL is a Java-based cloud infrastructure management project with a web dashboard.

## Technologies
- Java 21
- Spring Boot
- Maven
- MySQL 8
- HTML, CSS and JavaScript
- Microsoft Azure
- Azure SDK for Java

## Features
- Cloud infrastructure dashboard
- Create, view, update and delete resource records
- MySQL database integration
- Azure Resource Manager integration
- Read-only retrieval of Azure resources from a configured Resource Group

## Project Structure
- backend/ – Spring Boot application
- frontend/ – HTML, CSS and JavaScript dashboard

## Requirements
- Java 21
- MySQL 8
- Azure CLI
- Microsoft Azure account

## Local Setup
1. Clone this repository.
2. Create a MySQL database named `sunrail_db`.
3. Copy `backend/src/main/resources/application-example.properties` to `application.properties`.
4. Enter your own MySQL password and Azure configuration in the local `application.properties`.
5. Sign in using `az login`.
6. Open PowerShell in the `backend` folder.
7. Run `.\mvnw.cmd spring-boot:run`.
8. Open http://localhost:8080/

## Azure API
GET `/api/azure/resources`

This endpoint retrieves resources from the configured Azure Resource Group. An empty result means no resources were found.

## Security
Never upload real passwords, client secrets, access tokens or private configuration files.

## Project Status
The local Spring Boot application, MySQL integration, resource management API and Azure resource retrieval endpoint have been implemented.
