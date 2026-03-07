import Expense from '../models/Expense.js';
import User from '../models/User.js';

export const createExpense = async (req, res) => {
  try {
    const { category, amount, description, date, paymentMethod } = req.body;

    if (!category || !amount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const expense = new Expense({
      userId: req.user.userId,
      category,
      amount,
      description,
      date: date ? new Date(date) : new Date(),
      paymentMethod,
    });

    await expense.save();

    // Update user's total expenses
    await User.findByIdAndUpdate(
      req.user.userId,
      { $inc: { totalExpenses: amount } }
    );

    res.status(201).json({
      message: 'Expense created successfully',
      expense,
    });
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({ error: 'Failed to create expense' });
  }
};

export const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user.userId }).sort({
      date: -1,
    });
    res.json(expenses);
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({ error: 'Failed to get expenses' });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { category, amount, description, date, paymentMethod } = req.body;

    // Get old expense to calculate difference
    const oldExpense = await Expense.findOne({
      _id: id,
      userId: req.user.userId,
    });

    if (!oldExpense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const amountDifference = (amount || oldExpense.amount) - oldExpense.amount;

    const expense = await Expense.findOneAndUpdate(
      { _id: id, userId: req.user.userId },
      {
        $set: {
          category,
          amount,
          description,
          date: date ? new Date(date) : oldExpense.date,
          paymentMethod,
        },
      },
      { new: true }
    );

    // Update user's total expenses
    if (amountDifference !== 0) {
      await User.findByIdAndUpdate(
        req.user.userId,
        { $inc: { totalExpenses: amountDifference } }
      );
    }

    res.json({
      message: 'Expense updated successfully',
      expense,
    });
  } catch (error) {
    console.error('Update expense error:', error);
    res.status(500).json({ error: 'Failed to update expense' });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await Expense.findOneAndDelete({
      _id: id,
      userId: req.user.userId,
    });

    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    // Update user's total expenses
    await User.findByIdAndUpdate(
      req.user.userId,
      { $inc: { totalExpenses: -expense.amount } }
    );

    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({ error: 'Failed to delete expense' });
  }
};
