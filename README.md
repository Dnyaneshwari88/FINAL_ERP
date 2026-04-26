# Project Documentation

This document provides an overview of the project structure and guidelines for extending its functionality.

## Folder Structure

### Backend (`./backend`)

The backend is a Node.js application written in TypeScript.

- **`common/`**: Contains shared modules like authentication middleware.
  - `authMiddleware.ts`: Handles authentication logic for incoming requests.
  - `preAuthorize.ts`: Middleware for role-based authorization.
- **`config/`**: Configuration files for different environments.
  - `default.json`: Default configuration settings.
- **`constants/`**: Defines constant values used across the backend.
  - `entities.ts`: Constants related to database entities.
  - `rights.ts`: Constants defining user rights and permissions.
- **`controller/`**: Contains the route handlers and business logic for different API endpoints. Each subdirectory typically represents a resource.
  - `index.ts`: Exports all controllers.
  - **`admin/`**, **`auth/`**, **`locations/`**, **`roles/`**, **`users/`**: Each of these folders follows a similar structure:
    - `handler.ts`: Contains the route handler functions (e.g., for Express.js). These functions typically validate input, call service methods, and send HTTP responses.
    - `index.ts`: Exports the handler and service for the module.
    - `service.ts`: Contains the core business logic for the resource. Interacts with the database (via SQL queries) and performs operations.
    - `sql.ts`: Contains SQL queries related to the resource.
- **`types/`**: TypeScript type definitions.
  - `auth.d.ts`, `locations.d.ts`, `roles.d.ts`: Type definitions specific to different modules.
- **`utils/`**: Utility functions used throughout the backend.
  - `datetime.ts`: Date and time utility functions.
  - `db.ts`: Database connection and query utilities.
  - `email.ts`: Email sending utilities.
  - `httpErrors.ts`: Custom HTTP error classes.
  - `httpResponses.ts`: Standardized HTTP response functions.
  - `server.ts`: Server setup and initialization code.
- `app.ts`: The main entry point for the backend application.
- `package.json`: Node.js project manifest, including dependencies and scripts.
- `tsconfig.json`: TypeScript compiler configuration.

### Frontend (`./frontend`)

The frontend is a React application built with Vite and written in TypeScript.

- **`public/`**: Static assets that are served directly by the web server.
  - `vite.svg`: Vite logo.
  - **`icons/`**: SVG and PNG icons used in the application.
  - **`images/`**: Image assets like logos and background images.
- **`src/`**: Contains the source code for the frontend application.
  - **`app/`**: Redux store configuration.
    - `createAppSlice.ts`: Utility for creating Redux slices.
    - `hooks.ts`: Custom React hooks for Redux (e.g., `useAppDispatch`, `useAppSelector`).
    - `store.ts`: Redux store setup.
  - **`components/`**: Reusable UI components.
    - `autocomplete.tsx`, `labelItem.tsx`, `spinner.tsx`, `statusIndicator.tsx`, `timelineSpacer.tsx`, `timelineTag.tsx`: General-purpose UI components.
    - **`forms/`**: Components related to forms and input fields.
    - **`tables/`**: Components for displaying data in tables.
    - **`ui/`**: More specific UI components, potentially built from shadcn/ui or similar libraries.
  - **`constants/`**: Constant values used across the frontend.
    - `entities.ts`: Constants related to data entities (often mirroring backend).
    - `links.ts`: Navigation links and paths.
    - `reports.ts`: Constants related to reports.
  - **`features/`**: Modules for specific application features, often including Redux slices, components, and hooks related to that feature.
    - **`auth/`**: Authentication related components and logic.
  - **`layout/`**: Components that define the overall structure of the application.
    - `index.tsx`: Main layout component.
    - **`sidebar/`**: Sidebar navigation component.
    - **`Topbar/`**: Top navigation bar component.
  - **`lib/`**: Utility functions and libraries.
    - `api.ts`: Functions for making API calls to the backend.
    - `loaders.ts`: Data loading functions, possibly for React Router.
    - `query.ts`: Utilities related to data fetching or state management (e.g., React Query).
    - `utils.ts`: General utility functions.
  - **`pages/`**: Components representing different pages or views in the application. Each subdirectory typically corresponds to a route.
    - **`admin_login/`**, **`forgot_password/`**, **`home/`**, etc.: Each folder contains the main component for that page and potentially page-specific sub-components.
  - **`types/`**: TypeScript type definitions for the frontend.
    - `location.d.ts`, `role.d.ts`, `users.d.ts`: Type definitions specific to different data models.
  - `App.tsx`: The root React component.
  - `globals.css`: Global CSS styles.
  - `main.tsx`: The entry point for the React application (renders the root component).
  - `vite-env.d.ts`: TypeScript definitions for Vite environment variables.
- `components.json`: Likely configuration for a UI component library like shadcn/ui.
- `index.html`: The main HTML file for the single-page application.
- `package.json`: Frontend project manifest, including dependencies and scripts.
- `postcss.config.js`: PostCSS configuration.
- `tailwind.config.js`: Tailwind CSS configuration.
- `tsconfig.json`: TypeScript compiler configuration for the frontend.
- `tsconfig.node.json`: TypeScript configuration for Node.js scripts (e.g., Vite config).
- `vite.config.ts`: Vite build tool configuration.

## Extending the Application

### Adding a New Controller in the Backend

To add a new controller (e.g., for a new resource called "products"):

1.  **Create a New Directory**:
    Inside `backend/controller/`, create a new directory named `products`.
    ```bash
    mkdir backend/controller/products
    ```

2.  **Create Controller Files**:
    Inside `backend/controller/products/`, create the following files:
    -   `handler.ts`: This file will contain the route handlers.
        ```typescript
        // backend/controller/products/handler.ts
        import { Request, Response, NextFunction } from 'express';
        import * as productService from './service';
        import { sendSuccess } from '../../utils/httpResponses'; // Adjust path as needed

        export async function getAllProducts(req: Request, res: Response, next: NextFunction) {
            try {
                const products = await productService.fetchAllProducts();
                sendSuccess(res, products);
            } catch (error) {
                next(error);
            }
        }

        export async function createProduct(req: Request, res: Response, next: NextFunction) {
            try {
                const newProduct = await productService.addNewProduct(req.body);
                sendSuccess(res, newProduct, 201); // 201 Created
            } catch (error) {
                next(error);
            }
        }

        // Add other handlers (getProductById, updateProduct, deleteProduct) as needed
        ```
    -   `service.ts`: This file will contain the business logic.
        ```typescript
        // backend/controller/products/service.ts
        import * as productSql from './sql';
        import { executeQuery } from '../../utils/db'; // Adjust path as needed
        // import { Product } from '../../types/product.d.ts'; // Create this type definition

        // Define Product type if not already defined in a .d.ts file
        interface Product {
            id: number;
            name: string;
            price: number;
            // other properties
        }


        export async function fetchAllProducts(): Promise<Product[]> {
            // Example: const result = await executeQuery(productSql.GET_ALL_PRODUCTS);
            // return result.rows;
            console.log('Fetching all products...');
            return Promise.resolve([]); // Replace with actual DB interaction
        }

        export async function addNewProduct(productData: Omit<Product, 'id'>): Promise<Product> {
            // Example: const result = await executeQuery(productSql.CREATE_PRODUCT, [productData.name, productData.price]);
            // return result.rows[0];
            console.log('Adding new product:', productData);
            const newProduct: Product = { id: Date.now(), ...productData }; // Replace with actual DB interaction
            return Promise.resolve(newProduct);
        }

        // Add other service functions (fetchProductById, updateExistingProduct, removeProduct)
        ```
    -   `sql.ts`: This file will contain the SQL queries.
        ```typescript
        // backend/controller/products/sql.ts
        export const GET_ALL_PRODUCTS = 'SELECT * FROM products;';
        export const CREATE_PRODUCT = 'INSERT INTO products (name, price) VALUES ($1, $2) RETURNING *;';
        // Add other SQL queries (GET_PRODUCT_BY_ID, UPDATE_PRODUCT, DELETE_PRODUCT)
        ```
    -   `index.ts`: This file will export the handlers and services.
        ```typescript
        // backend/controller/products/index.ts
        export * as productHandlers from './handler';
        export * as productService from './service';
        ```

3.  **Define Types (Optional but Recommended)**:
    If you haven't already, create a type definition file for your new resource in `backend/types/`. For example, `product.d.ts`:
    ```typescript
    // backend/types/product.d.ts
    export interface Product {
        id: number;
        name: string;
        price: number;
        description?: string;
        // Add other relevant fields
    }

    export interface CreateProductPayload {
        name: string;
        price: number;
        description?: string;
    }
    ```
    Remember to import this type in your `service.ts` and `handler.ts` files.

4.  **Update Main Controller Index**:
    Open `backend/controller/index.ts` and add an export for your new product controller:
    ```typescript
    // backend/controller/index.ts
    // ... existing exports
    export * from './products'; // Add this line
    ```

5.  **Define Routes**:
    Open `backend/app.ts` (or your main routing file if it's separate) and add routes for the new "products" resource. You'll likely use an Express Router.
    ```typescript
    // backend/app.ts
    // ... other imports
    import express from 'express';
    import { productHandlers } from './controller/products'; // Or import from './controller' if using the main index
    // ... other middleware

    const app = express();
    app.use(express.json());

    // ... other routes

    const productRouter = express.Router();
    productRouter.get('/', productHandlers.getAllProducts);
    productRouter.post('/', productHandlers.createProduct);
    // Add other routes for GET by ID, PUT, DELETE

    app.use('/api/products', productRouter); // Define your base path for products

    // ... error handling and server start
    ```

6.  **Add to `entities.ts` and `rights.ts` (If Applicable)**:
    If your new resource needs to be part of the constants for entities or rights management:
    - Update `backend/constants/entities.ts`.
    - Update `backend/constants/rights.ts`.

7.  **Database Migrations (If Using a Migration Tool)**:
    If you are using a database migration tool (e.g., Knex, TypeORM migrations), create a new migration file to add the `products` table to your database schema.

8.  **Testing**:
    Write unit and integration tests for your new controller, service, and SQL queries.

### Adding a New Page in the Frontend

To add a new page (e.g., a "Products" page to display a list of products):

1.  **Create Page Component Directory**:
    Inside `frontend/src/pages/`, create a new directory for your page, e.g., `products`.
    ```bash
    mkdir frontend/src/pages/products
    ```

2.  **Create Page Component File**:
    Inside `frontend/src/pages/products/`, create a new `tsx` file, e.g., `ProductsPage.tsx`.
    ```tsx
    // frontend/src/pages/products/ProductsPage.tsx
    import React, { useEffect, useState } from 'react';
    // import { Product } from '../../types/product.d.ts'; // Create this type if needed
    import { apiClient } from '../../lib/api'; // Assuming you have an API client

    // Define Product type if not already defined in a .d.ts file
    interface Product {
        id: number;
        name: string;
        price: number;
    }

    const ProductsPage: React.FC = () => {
        const [products, setProducts] = useState<Product[]>([]);
        const [loading, setLoading] = useState<boolean>(true);
        const [error, setError] = useState<string | null>(null);

        useEffect(() => {
            const fetchProducts = async () => {
                try {
                    setLoading(true);
                    // Replace with your actual API call structure
                    const response = await apiClient.get<Product[]>('/products');
                    setProducts(response.data);
                    setError(null);
                } catch (err) {
                    setError('Failed to fetch products.');
                    console.error(err);
                } finally {
                    setLoading(false);
                }
            };

            fetchProducts();
        }, []);

        if (loading) return <div>Loading products...</div>;
        if (error) return <div>{error}</div>;

        return (
            <div>
                <h1>Products</h1>
                {products.length === 0 ? (
                    <p>No products found.</p>
                ) : (
                    <ul>
                        {products.map(product => (
                            <li key={product.id}>
                                {product.name} - ${product.price}
                            </li>
                        ))}
                    </ul>
                )}
                {/* Add UI for creating/editing products here */}
            </div>
        );
    };

    export default ProductsPage;
    ```

3.  **Define Frontend Types (Optional but Recommended)**:
    If your page deals with new data structures, define corresponding types in `frontend/src/types/`. For example, `product.d.ts`:
    ```typescript
    // frontend/src/types/product.d.ts
    export interface Product {
        id: number;
        name: string;
        price: number;
        description?: string;
    }
    ```
    Import this type in your `ProductsPage.tsx`.

4.  **Add Routing**:
    Open `frontend/src/App.tsx` (or your main routing configuration file, often using React Router). Add a new route for your page.
    ```tsx
    // frontend/src/App.tsx
    import React from 'react';
    import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
    // ... other imports
    import HomePage from './pages/home/HomePage'; // Example
    import ProductsPage from './pages/products/ProductsPage'; // Import your new page
    import MainLayout from './layout'; // Assuming you have a main layout

    function App() {
        return (
            <Router>
                <Routes>
                    <Route element={<MainLayout />}> {/* Wrap with layout if needed */}
                        <Route path="/" element={<HomePage />} />
                        <Route path="/products" element={<ProductsPage />} /> {/* Add your new route */}
                        {/* ... other routes */}
                    </Route>
                    {/* ... routes outside main layout (e.g., login) */}
                </Routes>
            </Router>
        );
    }

    export default App;
    ```

5.  **Add Navigation Link (Optional)**:
    If you want to add a link to your new page in the sidebar or top bar:
    -   Update `frontend/src/layout/sidebar/Sidebar.tsx` (or similar).
    -   Update `frontend/src/constants/links.ts` if you manage links centrally.
    Example in `links.ts`:
    ```typescript
    // frontend/src/constants/links.ts
    export const navLinks = [
        // ... other links
        { name: 'Products', path: '/products', icon: /* some icon component or path */ },
    ];
    ```
    Then, map over `navLinks` in your navigation component.

6.  **Create Supporting Components (Optional)**:
    If your new page requires specific reusable components (e.g., `ProductCard`, `ProductForm`), create them in `frontend/src/components/` or within a subdirectory of your page's folder (`frontend/src/pages/products/components/`).

7.  **API Integration**:
    -   Ensure your `frontend/src/lib/api.ts` (or equivalent) has methods to interact with the new backend endpoints for products.
    -   If using a state management library like Redux Toolkit or React Query, consider adding slices/queries for managing product data.

8.  **Styling**:
    Add any necessary styles for your new page, either in `globals.css`, a dedicated CSS module for the page, or using Tailwind CSS classes directly in your component.

This provides a comprehensive guide to understanding and extending the project.
