public class InternationalShipping implements ShippingCost {

    @Override
    public double calculateCost(double weight) {

        return weight * 50;
    }
}
