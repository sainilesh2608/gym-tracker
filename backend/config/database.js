import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

// MySQL connection with Sequelize
const sequelize = new Sequelize(
  process.env.DB_NAME || "gym_tracker",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    dialect: "mysql",
    logging: false, // set to console.log if you want to see queries
  }
);

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("MySQL Connected successfully");

    // Sync models with database (create tables if not exist)
    await sequelize.sync();
    console.log("Database models synchronized");

    return sequelize;
  } catch (error) {
    console.error("Database connection error:", error.message);
    process.exit(1);
  }
};

export default sequelize;