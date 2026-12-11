public class ExpressShipping implements ShippingCost {

    @Override
    public double calculateCost(double weight) {

        return weight * 20;
    }
}
