const express = require('express');

module.exports = (prisma) => {
  const router = express.Router();

  // GET /api/transactions
  router.get('/', async (req, res) => {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user.userId },
      include: { category: true },
      orderBy: { date: 'desc' },
    });

    res.json(transactions);
  });

  // POST /api/transactions
  router.post('/', async (req, res) => {
    const { amount, type, date, categoryId, note } = req.body;

    if (!amount || !type || !date || !categoryId) {
      return res.status(400).json({ message: 'Chýbajú povinné polia' });
    }

    const tx = await prisma.transaction.create({
      data: {
        amount: parseFloat(amount),
        type,
        date: new Date(date),
        note: note || null,
        userId: req.user.userId,
        categoryId,
      },
    });

    res.status(201).json(tx);
  });

    // DELETE /api/transactions/:id
  router.delete('/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({ message: 'Neplatné ID transakcie' });
    }

    // najprv overíme, že transakcia patrí prihlásenému používateľovi
    const existing = await prisma.transaction.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Transakcia neexistuje' });
    }

    await prisma.transaction.delete({
      where: { id },
    });

    return res.status(204).send();
  });

  return router;
};
