require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

async function checkPrice(priceId) {
  try {
    console.log(`\n🔍 Checking Price ID: ${priceId}`);
    console.log(
      `📝 Using key: ${process.env.STRIPE_SECRET_KEY?.substring(0, 20)}...`
    );

    const price = await stripe.prices.retrieve(priceId);

    console.log('✅ Price found!');
    console.log({
      id: price.id,
      product: price.product,
      amount: price.unit_amount,
      currency: price.currency,
      recurring: price.recurring,
      active: price.active,
      livemode: price.livemode,
    });

    return price;
  } catch (error) {
    console.log('❌ Error:', error.message);

    if (error.message.includes('similar object exists in test mode')) {
      console.log(
        '\n⚠️  This Price ID exists in TEST mode, but you are using a LIVE key.'
      );
      console.log(
        '💡 Solution: Switch to TEST mode key or use a LIVE mode Price ID.'
      );
    } else if (error.message.includes('similar object exists in live mode')) {
      console.log(
        '\n⚠️  This Price ID exists in LIVE mode, but you are using a TEST key.'
      );
      console.log(
        '💡 Solution: Switch to LIVE mode key or use a TEST mode Price ID.'
      );
    }

    return null;
  }
}

const priceId = process.argv[2] || 'price_1Sw3MYDBwdqFD7hDfjdH5f8Y';
checkPrice(priceId);
