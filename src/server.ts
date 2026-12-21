import app from './app';
import config from './config';
import { pool } from './config/db';
import { initDb } from './config/initDb';



const startServer = async () => {
    try {
        await initDb();

        const time = await pool.query('SELECT NOW()');
        console.log("Database created successfully:", time.rows[0].now);
        app.listen(config.port, () => {
            console.log(`Server is running on port ${config.port}`);
        });
    } catch (error) {
        console.error('Error starting server:', error);
    }
};
startServer();