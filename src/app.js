import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

const getHistory = (req) => {
  return req.cookies.calculatorHistory
    ? JSON.parse(req.cookies.calculatorHistory)
    : [];
};

const updateHistory = (res, newOperation) => {
  const history = getHistory({ cookies: res.req.cookies });
  history.push(newOperation);
  const limitedHistory = history.slice(-10);
  res.cookie("calculatorHistory", JSON.stringify(limitedHistory), {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "lax",
  });
  return limitedHistory;
};

const validateNumbers = (num1, num2) => {
  if (num1 === undefined || num2 === undefined) {
    return { error: "Se requieren dos números: num1 y num2" };
  }
  const a = parseFloat(num1);
  const b = parseFloat(num2);
  if (isNaN(a) || isNaN(b)) {
    return { error: "Los valores deben ser números válidos" };
  }
  return { a, b };
};

app.post("/api/sumar", (req, res) => {
  try {
    const { num1, num2 } = req.body;
    const validation = validateNumbers(num1, num2);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }
    const { a, b } = validation;
    const resultado = a + b;
    const operacion = `${a} + ${b} = ${resultado}`;
    const history = updateHistory(res, operacion);
    res.json({
      operacion: "suma",
      num1: a,
      num2: b,
      resultado,
      historial: history,
    });
  } catch (error) {
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

app.post("/api/restar", (req, res) => {
  try {
    const { num1, num2 } = req.body;
    const validation = validateNumbers(num1, num2);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }
    const { a, b } = validation;
    const resultado = a - b;
    const operacion = `${a} - ${b} = ${resultado}`;
    const history = updateHistory(res, operacion);
    res.json({
      operacion: "resta",
      num1: a,
      num2: b,
      resultado,
      historial: history,
    });
  } catch (error) {
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

app.post("/api/multiplicar", (req, res) => {
  try {
    const { num1, num2 } = req.body;
    const validation = validateNumbers(num1, num2);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }
    const { a, b } = validation;
    const resultado = a * b;
    const operacion = `${a} × ${b} = ${resultado}`;
    const history = updateHistory(res, operacion);
    res.json({
      operacion: "multiplicacion",
      num1: a,
      num2: b,
      resultado,
      historial: history,
    });
  } catch (error) {
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

app.post("/api/dividir", (req, res) => {
  try {
    const { num1, num2 } = req.body;
    const validation = validateNumbers(num1, num2);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }
    const { a, b } = validation;
    if (b === 0) {
      return res.status(400).json({ error: "No se puede dividir por cero" });
    }
    const resultado = a / b;
    const operacion = `${a} ÷ ${b} = ${resultado}`;
    const history = updateHistory(res, operacion);
    res.json({
      operacion: "division",
      num1: a,
      num2: b,
      resultado,
      historial: history,
    });
  } catch (error) {
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

app.get("/api/historial", (req, res) => {
  try {
    const history = getHistory(req);
    res.json({
      historial: history,
      total_operaciones: history.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Error al obtener el historial" });
  }
});

app.delete("/api/historial", (req, res) => {
  try {
    res.clearCookie("calculatorHistory");
    res.json({ message: "Historial limpiado correctamente" });
  } catch (error) {
    res.status(500).json({ error: "Error al limpiar el historial" });
  }
});

app.get("/api/health", (req, res) => {
  res.json({
    message: "Calculadora API funcionando correctamente",
    endpoints: {
      sumar: "POST /api/sumar",
      restar: "POST /api/restar",
      multiplicar: "POST /api/multiplicar",
      dividir: "POST /api/dividir",
      historial: "GET /api/historial",
      limpiar_historial: "DELETE /api/historial",
    },
  });
});

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

app.listen(PORT, () => {
  console.log(`🚀 Calculadora API ejecutándose en http://localhost:${PORT}`);
  console.log(`📊 Endpoints disponibles:`);
  console.log(`   POST /api/sumar`);
  console.log(`   POST /api/restar`);
  console.log(`   POST /api/multiplicar`);
  console.log(`   POST /api/dividir`);
  console.log(`   GET  /api/historial`);
  console.log(`   DELETE /api/historial`);
  console.log(`   GET  /api/health`);
});