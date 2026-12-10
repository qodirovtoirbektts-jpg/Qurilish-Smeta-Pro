# ER Diagram - Qurilish Smeta Pro

```mermaid
erDiagram
    CATEGORIES ||--o{ MATERIALS : contains
    PROJECTS ||--o{ ROOMS : has
    PROJECTS ||--o{ ESTIMATES : generates

    CATEGORIES {
        int id PK
        string name
        string description
    }

    MATERIALS {
        string id PK
        string name
        int category_id FK
        string unit
        numeric default_price
        numeric consumption_norm
        numeric waste_percentage
    }

    PROJECTS {
        int id PK
        string title
        numeric total_area
        numeric grand_total
        timestamp created_at
    }

    ROOMS {
        int id PK
        int project_id FK
        string name
        numeric length
        numeric width
        numeric height
        int doors_count
        int windows_count
    }
}
```
