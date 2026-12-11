public class StandardShipping implements ShippingCost {

    @Override
    public double calculateCost(double weight) {

        return weight * 10;
    }
}
