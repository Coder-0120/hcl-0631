//TIP To <b>Run</b> code, press <shortcut actionId="Run"/> or
// click the <icon src="AllIcons.Actions.Execute"/> icon in the gutter.
public class Main {

    public static void main(String[] args) {

        ShippingCalculator calculator =
                new ShippingCalculator();

        // Standard Shipping
        ShippingCost standard = new StandardShipping();

        System.out.println(
                "Standard Shipping: Rs. " +
                        calculator.calculate(standard, 5)
        );

        // Express Shipping
        ShippingCost express = new ExpressShipping();

        System.out.println(
                "Express Shipping: Rs. " +
                        calculator.calculate(express, 5)
        );

        // International Shipping
        ShippingCost international = new InternationalShipping();

        System.out.println(
                "International Shipping: Rs. " +
                        calculator.calculate(international, 5)
        );
    }
}