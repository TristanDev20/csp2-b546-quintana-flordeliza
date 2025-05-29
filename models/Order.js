const mongoose = require('mongoose');
const { Schema } = mongoose; 

const orderSchema = new mongoose.Schema({
	userId: {
		type: Schema.Types.ObjectId,
		required: [true, 'User ID is Required']
	},
	productOrdered: [
		{
			productId: {
				type: Schema.Types.ObjectId,
				required: [true, 'Product ID is Required']
			},
			quantity: {
				type: Number,
				required: [true, 'Quantity is Required']
			},
			subtotal: {
				type: Number,
				required: [true, 'Subtotal is Required']
			}
		}
	],
	totalPrice: {
		type: Number,
		required: [true, 'Total Price is Required']
	},
	orderedOn: {
		type: Date,
		default: Date.now
	},
	status: {
		type: String,
		default: 'Pending'
	}
});

module.exports = mongoose.model('Order', orderSchema);