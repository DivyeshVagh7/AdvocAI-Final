from django.test import TestCase
from utils.calculator import add, subtract, multiply, divide, is_positive, is_even, max_of_three

class CalculatorTestCase(TestCase):
    """Test cases for calculator utility functions."""
    
    def test_add_positive_numbers(self):
        """Test adding two positive numbers."""
        self.assertEqual(add(2, 3), 5)
        self.assertEqual(add(10, 20), 30)
    
    def test_add_negative_numbers(self):
        """Test adding negative numbers."""
        self.assertEqual(add(-5, -3), -8)
        self.assertEqual(add(-10, 5), -5)
    
    def test_subtract(self):
        """Test subtraction."""
        self.assertEqual(subtract(10, 5), 5)
        self.assertEqual(subtract(5, 10), -5)
    
    def test_multiply(self):
        """Test multiplication."""
        self.assertEqual(multiply(3, 4), 12)
        self.assertEqual(multiply(-2, 5), -10)
    
    def test_divide(self):
        """Test division."""
        self.assertEqual(divide(10, 2), 5)
        self.assertEqual(divide(9, 3), 3)
    
    def test_divide_by_zero(self):
        """Test division by zero raises error."""
        with self.assertRaises(ValueError):
            divide(10, 0)
    
    def test_is_positive(self):
        """Test positive number check."""
        self.assertTrue(is_positive(5))
        self.assertTrue(is_positive(100))
        self.assertFalse(is_positive(-5))
        self.assertFalse(is_positive(0))
    
    def test_is_even(self):
        """Test even number check."""
        self.assertTrue(is_even(2))
        self.assertTrue(is_even(100))
        self.assertFalse(is_even(3))
        self.assertFalse(is_even(101))
    
    def test_max_of_three(self):
        """Test finding maximum of three numbers."""
        self.assertEqual(max_of_three(1, 2, 3), 3)
        self.assertEqual(max_of_three(3, 2, 1), 3)
        self.assertEqual(max_of_three(2, 3, 1), 3)
        self.assertEqual(max_of_three(5, 5, 5), 5)
