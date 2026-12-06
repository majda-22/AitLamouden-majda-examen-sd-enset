# Examen Systèmes Distribués

---

<div align="center">

### Rapport de Projet — Architecture Microservices, Event Sourcing & CQRS

| | |
| :--- | :--- |
| **Étudiant** | Amine Edarkaoui |
| **Filière** | II-BDCC 3 |
| **Stack technique** | Spring Boot / Spring Cloud • Axon Framework & Server • Apache Kafka & Streams • MySQL • Keycloak • Angular • Docker |

</div>

---

## Sommaire & Avancement

- [x] **1. Architecture technique du projet**
- [x] **2. Diagramme de classes global du projet**
- [ ] **3. Déploiement d'Axon Server et Apache Kafka Broker**
- [ ] **4. Micro-service `customer-service`**
- [ ] **5. Micro-service `inventory-service`**
- [ ] **6. Micro-service `order-service`**
- [ ] **7. Services techniques Spring Cloud (`discovery`, `config`, `gateway`)**
- [ ] **8. Micro-service `analytics-service` (Kafka Streams — fenêtre de 5s)**
- [ ] **9. Application Frontend Angular**
- [ ] **10. Sécurisation OAuth2 / OIDC avec Keycloak**
- [ ] **11. Orchestration Docker (`docker-compose.yml`)**

---

## 1. Architecture technique du projet

L'application repose sur une architecture distribuée orientée événements combinant **CQRS** (*Command Query Responsibility Segregation*) et **Event Sourcing** via **Axon Framework / Axon Server**, complétée par **Apache Kafka** et **Kafka Streams** pour le traitement analytique en temps réel. Chaque micro-service métier est découplé en deux parties indépendantes (`Command` et `Query`) avec sa propre base de lecture **MySQL**.

![Architecture technique du projet](docs/diagrams/architecture-technique.png)

*Figure 1 — Architecture technique globale du système distribué ([source éditable SVG](docs/diagrams/architecture-technique.svg)).*

### Composants et ports réseau

| Composant | Rôle principal | Technologie | Port(s) |
| :--- | :--- | :--- | :--- |
| **Frontend** | Interface SPA client & tableau de bord temps réel | Angular | `4200` |
| **Keycloak IAM** | Authentification OAuth2 / OIDC et émission de JWT | Keycloak | `8080` |
| **API Gateway** | Point d'entrée unique, routage dynamique, validation JWT | Spring Cloud Gateway | `8888` |
| **Discovery Service** | Enregistrement et découverte dynamique des services | Netflix Eureka Server | `8761` |
| **Config Service** | Gestion centralisée des configurations | Spring Cloud Config | `9999` |
| **Customer-Service** | Gestion des clients (`Command` / `Query` + `customer_db`) | Spring Boot, Axon, MySQL | `8081` |
| **Inventory-Service** | Gestion des catégories et produits (`Command` / `Query` + `inventory_db`) | Spring Boot, Axon, MySQL | `8082` |
| **Order-Service** | Gestion des commandes (`Command` / `Query` + `order_db`) & producteur Kafka | Spring Boot, Axon, MySQL, Kafka | `8083` |
| **Analytics-Service** | Agrégation temps réel sur fenêtre de 5 s et flux SSE (`/analytics`) | Spring Cloud Stream, Kafka Streams | `8084` |
| **Axon Server** | Bus de commandes, bus d'événements et Event Store distribué | Axon Server | `8024` (HTTP) / `8124` (gRPC) |
| **Apache Kafka** | Broker de messages pour le streaming analytique (`orders-topic`) | Apache Kafka | `9092` |

---

## 2. Diagramme de classes global du projet

Chaque micro-service encapsule son propre domaine (*Bounded Context*). Les relations intra-service sont modélisées par des associations/compositions UML classiques, tandis que les liens inter-services reposent uniquement sur des références logiques par identifiant (`customerId`, `productId`) afin de préserver l'indépendance des bases de données.

![Diagramme de classes global](docs/diagrams/diagramme-classes.png)

*Figure 2 — Diagramme de classes global du modèle métier ([source éditable SVG](docs/diagrams/diagramme-classes.svg)).*

### Dictionnaire du modèle métier

| Micro-service | Entité / Énumération | Attributs / Valeurs clés | Relations |
| :--- | :--- | :--- | :--- |
| **`customer-service`** | `Customer` | `id`, `name`, `address`, `email`, `phone` | Référencé par `Order.customerId` |
| **`inventory-service`** | `Category` | `id`, `name`, `description` | `1` — `*` `Product` |
| **`inventory-service`** | `Product` | `id`, `name`, `price`, `quantity`, `state` | Appartient à `Category` ; utilise `ProductState` |
| **`inventory-service`** | `ProductState` | `DISPONIBLE`, `RUPTURE`, `PRODUCTION`, `ABANDON` | Énumération d'état produit |
| **`order-service`** | `Order` | `id`, `orderDate`, `deliveryDate`, `deliveryAddress`, `status`, `customerId` | `1` ◆— `1..*` `OrderLine` ; `«ref ID»` → `Customer` |
| **`order-service`** | `OrderLine` | `id`, `productId`, `quantity`, `unitPrice`, `discount` | Appartient à `Order` ; `«ref ID»` → `Product` |
| **`order-service`** | `OrderStatus` | `CREE`, `ACTIVEE`, `ABANDONNEE`, `EN_PREPARATION`, `EXPEDIEE`, `LIVREE` | Énumération de cycle de vie commande |
