import app from './app';

const printRoutes = () => {
    const routes: string[] = [];

    app._router.stack.forEach((middleware: any) => {
        if (middleware.route) { // routes registered directly on the app
            routes.push(`${Object.keys(middleware.route.methods).join(', ').toUpperCase()} ${middleware.route.path}`);
        } else if (middleware.name === 'router') { // router middleware
            middleware.handle.stack.forEach((handler: any) => {
                if (handler.route) {
                    const method = Object.keys(handler.route.methods).join(', ').toUpperCase();
                    // This is a simplified way to guess the mounting path, 
                    // effective path reconstruction is harder in express 4 without extra tools
                    // but we can at least see if the router is loaded.
                    routes.push(`ROUTER: ${method} ${handler.route.path}`);
                }
            });
        }
    });

    console.log('--- REGISTERED ROUTES (Simple Scan) ---');
    console.log(routes.join('\n'));

    // Specific check for purchase
    console.log('\n--- MODULES ---');
    // We can't easily iterate app.use mounts in a readable way without external libs
    // but we can check if we can fire a request to it internally.
};

printRoutes();
