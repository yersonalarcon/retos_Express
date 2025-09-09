import express from 'express';
import cookieParser from 'cookie-parser';

const router = express.Router();

// Middleware para parsear cookies
router.use(cookieParser());

// Helper para obtener y actualizar el historial
const getHistory = (req) => {
  return req.cookies.calculatorHistory ? JSON.parse(req.cookies.calculatorHistory) : [];
};

const updateHistory = (res, newOperation) => {
  const history = getHistory({ cookies: res.req.cookies });
  history.push(newOperation);
  
  // Mantener solo las últimas 10 operaciones
  const limitedHistory = history.slice(-10);
  
  res.cookie('calculatorHistory', JSON.stringify(limitedHistory), {
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
    httpOnly: true
  });
  
  return limitedHistory;
};

// Endpoint para sumar
router.post('/sumar', (req, res) => {
  try {
    const { num1, num2 } = req.body;
    
    if (num1 === undefined || num2 === undefined) {
      return res.status(400).json({ error: 'Se requieren dos números: num1 y num2' });
    }
    
    const a = parseFloat(num1);
    const b = parseFloat(num2);
    
    if (isNaN(a) || isNaN(b)) {
      return res.status(400).json({ error: 'Los valores deben ser números válidos' });
    }
    
    const resultado = a + b;
    const operacion = `${a} + ${b} = ${resultado}`;
    
    const history = updateHistory(res, operacion);
    
    res.json({
      operacion: 'suma',
      num1: a,
      num2: b,
      resultado,
      historial: history
    });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint para restar
router.post('/restar', (req, res) => {
  try {
    const { num1, num2 } = req.body;
    
    if (num1 === undefined || num2 === undefined) {
      return res.status(400).json({ error: 'Se requieren dos números: num1 y num2' });
    }
    
    const a = parseFloat(num1);
    const b = parseFloat(num2);
    
    if (isNaN(a) || isNaN(b)) {
      return res.status(400).json({ error: 'Los valores deben ser números válidos' });
    }
    
    const resultado = a - b;
    const operacion = `${a} - ${b} = ${resultado}`;
    
    const history = updateHistory(res, operacion);
    
    res.json({
      operacion: 'resta',
      num1: a,
      num2: b,
      resultado,
      historial: history
    });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint para multiplicar
router.post('/multiplicar', (req, res) => {
  try {
    const { num1, num2 } = req.body;
    
    if (num1 === undefined || num2 === undefined) {
      return res.status(400).json({ error: 'Se requieren dos números: num1 y num2' });
    }
    
    const a = parseFloat(num1);
    const b = parseFloat(num2);
    
    if (isNaN(a) || isNaN(b)) {
      return res.status(400).json({ error: 'Los valores deben ser números válidos' });
    }
    
    const resultado = a * b;
    const operacion = `${a} × ${b} = ${resultado}`;
    
    const history = updateHistory(res, operacion);
    
    res.json({
      operacion: 'multiplicacion',
      num1: a,
      num2: b,
      resultado,
      historial: history
    });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint para dividir
router.post('/dividir', (req, res) => {
  try {
    const { num1, num2 } = req.body;
    
    if (num1 === undefined || num2 === undefined) {
      return res.status(400).json({ error: 'Se requieren dos números: num1 y num2' });
    }
    
    const a = parseFloat(num1);
    const b = parseFloat(num2);
    
    if (isNaN(a) || isNaN(b)) {
      return res.status(400).json({ error: 'Los valores deben ser números válidos' });
    }
    
    if (b === 0) {
      return res.status(400).json({ error: 'No se puede dividir por cero' });
    }
    
    const resultado = a / b;
    const operacion = `${a} ÷ ${b} = ${resultado}`;
    
    const history = updateHistory(res, operacion);
    
    res.json({
      operacion: 'division',
      num1: a,
      num2: b,
      resultado,
      historial: history
    });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint para obtener el historial
router.get('/historial', (req, res) => {
  try {
    const history = getHistory(req);
    res.json({
      historial: history,
      total_operaciones: history.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el historial' });
  }
});

// Endpoint para limpiar el historial
router.delete('/historial', (req, res) => {
  try {
    res.clearCookie('calculatorHistory');
    res.json({ message: 'Historial limpiado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al limpiar el historial' });
  }
});

export default router;