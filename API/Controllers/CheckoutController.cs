using Domain;
using Microsoft.AspNetCore.Mvc;
using Persistence;
using Stripe.Checkout;
using System.ComponentModel.DataAnnotations;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CheckoutController : ControllerBase
{
    private readonly DataContext _context;

    public CheckoutController(DataContext context)
    {
        _context = context;
    }

    [HttpPost("create-session")]
    public async Task<ActionResult<CreateSessionResponse>> CreateCheckoutSession(
        [FromBody] CreateCheckoutSessionRequest request)
    {
        if (request.Items.Count == 0)
        {
            return BadRequest("Cart is empty");
        }

        var lineItems = new List<SessionLineItemOptions>();
        var orderItems = new List<OrderItem>();
        decimal totalAmount = 0;

        foreach (var item in request.Items)
        {
            var product = await _context.Products.FindAsync(item.ProductId);

            if (product == null)
            {
                return BadRequest($"Product with ID {item.ProductId} not found");
            }

            var priceToUse = product.IsOnSale && product.SalePrice.HasValue
                ? product.SalePrice.Value
                : product.Price;

            var priceInCents = (long)(priceToUse * 100);

            lineItems.Add(new SessionLineItemOptions
            {
                PriceData = new SessionLineItemPriceDataOptions
                {
                    Currency = "usd",
                    UnitAmount = priceInCents,
                    ProductData = new SessionLineItemPriceDataProductDataOptions
                    {
                        Name = product.Name,
                        Description = product.Description
                    }
                },
                Quantity = item.Quantity
            });

            orderItems.Add(new OrderItem
            {
                ProductId = product.Id,
                ProductName = product.Name,
                Quantity = item.Quantity,
                PriceAtPurchase = priceToUse
            });

            totalAmount += priceToUse * item.Quantity;
        }

        var order = new Order
        {
            CustomerEmail = request.CustomerEmail,
            Status = OrderStatus.Pending,
            TotalAmount = totalAmount,
            CreatedDate = DateTime.Now,
            OrderItems = orderItems
        };

        _context.Orders.Add(order);
        await _context.SaveChangesAsync();

        var options = new SessionCreateOptions
        {
            PaymentMethodTypes = new List<string> { "card" },
            LineItems = lineItems,
            Mode = "payment",
            SuccessUrl = "http://localhost:5173/order/success?session_id={CHECKOUT_SESSION_ID}",
            CancelUrl = "http://localhost:5173/checkout/cancelled",
            CustomerEmail = request.CustomerEmail,
            ClientReferenceId = order.Id.ToString()
        };

        var service = new SessionService();
        var session = await service.CreateAsync(options);

        order.StripeSessionId = session.Id;
        await _context.SaveChangesAsync();

        return Ok(new CreateSessionResponse
        {
            SessionId = session.Id,
            Url = session.Url
        });
    }
}

public class CreateCheckoutSessionRequest
{
    [Required]
    [EmailAddress]
    public string CustomerEmail { get; set; } = string.Empty;

    [Required]
    public List<CartItemRequest> Items { get; set; } = new List<CartItemRequest>();
}

public class CreateSessionResponse
{
    public string SessionId { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
}