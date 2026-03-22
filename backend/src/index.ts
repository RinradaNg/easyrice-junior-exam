import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { calculateRice } from "./utils/calculate";

const app = express();
app.use(cors());
app.use(express.json());

const DATA_PATH = path.join(__dirname, "../data/history.json");
const STANDARD_PATH = path.join(__dirname, "../data/standards.json");
const RAW_PATH = path.join(__dirname, "../data/raw.json");

// =========================
// Helper: อ่าน JSON กัน error
// =========================
const readJSON = (filePath: string) => {
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error("Read file error:", err);
    return [];
  }
};

// =========================
// GET standards
// =========================
app.get("/standard", (req, res) => {
  const data = readJSON(STANDARD_PATH);
  res.json(data);
});

// =========================
// GET history
// =========================
app.get("/history", (req, res) => {
  const data = readJSON(DATA_PATH);
  res.json(data);
});

// =========================
// GET history by id
// =========================
app.get("/history/:id", (req, res) => {
  const data = readJSON(DATA_PATH);
  const item = data.find((i: any) => i.id === req.params.id);

  if (!item) {
    return res.status(404).json({ message: "Not found" });
  }

  res.json(item);
});

// =========================
// POST create 
// =========================
app.post("/history", (req, res) => {
  const history = readJSON(DATA_PATH);
  const standards = readJSON(STANDARD_PATH);
  const rawDefault = readJSON(RAW_PATH);

  if (!req.body.name) {
    return res.status(400).json({ message: "Name is required" });
  }

  if (!req.body.standardId) {
    return res.status(400).json({ message: "Standard is required" });
  }

  if (req.body.rawData && !Array.isArray(req.body.rawData)) {
    return res.status(400).json({ message: "Invalid rawData" });
  }

  if (Array.isArray(req.body.rawData) && req.body.rawData.length === 0) {
    return res.status(400).json({ message: "rawData is empty" });
  }

  const selectedStd = standards.find((s: any) => s.id === req.body.standardId);

  if (!selectedStd) {
    return res.status(400).json({ message: "Standard not found" });
  }

  let rawData = rawDefault;
  if (Array.isArray(req.body.rawData) && req.body.rawData.length > 0) {
    rawData = req.body.rawData;
  }

  const result = calculateRice(rawData, selectedStd);

  const newItem = {
    id: `INS-${Date.now()}`,
    name: req.body.name,
    standardId: req.body.standardId,
    standardName: selectedStd.name,
    note: req.body.note || "",
    price: req.body.price || null,
    samplingPoint: req.body.samplingPoint || [],
    datetime: req.body.datetime || null,
    rawData,
    result,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  history.push(newItem);
  fs.writeFileSync(DATA_PATH, JSON.stringify(history, null, 2));

  res.json(newItem);
});

// =========================
// PUT update 
// =========================
app.put("/history/:id", (req, res) => {
  const history = readJSON(DATA_PATH);
  const standards = readJSON(STANDARD_PATH);

  const index = history.findIndex((i: any) => i.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "Not found" });
  }

  const currentItem = history[index];
  let result = currentItem.result;
  let standardName = currentItem.standardName;

  // ✅ ถ้ามีการส่ง standardId มาใหม่ และไม่เหมือนเดิม ให้คำนวณใหม่
  if (req.body.standardId && req.body.standardId !== currentItem.standardId) {
    const selectedStd = standards.find((s: any) => s.id === req.body.standardId);
    if (selectedStd) {
      result = calculateRice(currentItem.rawData, selectedStd);
      standardName = selectedStd.name;
    }
  }

  history[index] = {
    ...currentItem,
    ...req.body,
    standardName, 
    result,       
    updatedAt: new Date().toISOString(),
  };

  fs.writeFileSync(DATA_PATH, JSON.stringify(history, null, 2));

  res.json(history[index]);
});

// =========================
// DELETE
// =========================
app.delete("/history", (req, res) => {
  const { ids } = req.body;

  if (!Array.isArray(ids)) {
    return res.status(400).json({ message: "Invalid ids" });
  }

  let history = readJSON(DATA_PATH);
  history = history.filter((i: any) => !ids.includes(i.id));

  fs.writeFileSync(DATA_PATH, JSON.stringify(history, null, 2));

  res.json({ success: true });
});

// =========================
// START SERVER
// =========================
app.listen(3000, () => {
  console.log("✅ Backend running on http://localhost:3000");
});