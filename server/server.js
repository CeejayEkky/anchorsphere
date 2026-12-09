import { connectDB } from "./config/db.js";
import app from "./app.js";

await connectDB();

const PORT = process.env.PORT || 5000

const server = app.listen(PORT, ()=> {
    console.log(`SERVER IS RUNNING ON ${PORT}`);
})

process.on('unhandledRejection', (err) => {
    console.error(`Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1))
})

process.on('uncaughtException', (err) => {
    console.error(`Unhandled Exception: ${err.message}`);
    process.exit(1)
})

export default server