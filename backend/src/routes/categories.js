const express = require('express');

module.exports = (prisma) => {
  const router = express.Router();

  // GET /api/categories
  router.get('/', async (req, res) => {
    const categories = await prisma.category.findMany({
      where: { userId: req.user.userId },
      orderBy: { id: 'asc' },
    });
    res.json(categories);
  });

  // POST /api/categories
  router.post('/', async (req, res) => {
    const { name, type } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: 'Name a type sú povinné' });
    }

    const category = await prisma.category.create({
      data: {
        name,
        type,
        userId: req.user.userId,
      },
    });

    res.status(201).json(category);
  });

    // DELETE /api/categories/:id
  router.delete('/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({ message: 'Neplatné ID kategórie' });
    }

    // overíme, že kategória patrí používateľovi
    const existing = await prisma.category.findFirst({
      where: { id, userId: req.user.userId },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Kategória neexistuje' });
    }

    // skontrolujeme, či na kategóriu nie sú naviazané transakcie
    const used = await prisma.transaction.findFirst({
      where: {
        userId: req.user.userId,
        categoryId: id,
      },
    });

    if (used) {
      return res.status(400).json({
        message: 'Kategóriu nie je možné zmazať, pretože má priradené transakcie.',
      });
    }

    await prisma.category.delete({
      where: { id },
    });

    return res.status(204).send();
  });

  return router;
};
