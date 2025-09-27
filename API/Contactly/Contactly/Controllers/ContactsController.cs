using Contactly.Data;
using Contactly.Models;
using Contactly.Models.Domain;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;


namespace Contactly.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ContactsController : ControllerBase
    {
        private readonly ContactlyDbContext dbContext;

        public ContactsController(ContactlyDbContext dbContext)
        {
            this.dbContext = dbContext;
        }



        [HttpGet]
        public async Task<IActionResult> GetAllContacts()
        {
            var contacts = await dbContext.Contacts.ToListAsync();
            return Ok(contacts);
        }

        [HttpGet("{id:guid}", Name = "GetContactById")]
        public async Task<IActionResult> GetContactById([FromRoute] Guid id)
        {
            var contact = await dbContext.Contacts.FindAsync(id);
            return contact is null ? NotFound() : Ok(contact);
        }

        [HttpPost]
        public async Task<IActionResult> AddContact([FromBody] AddContactRequestDTO request)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var domainModelContact = new Contact
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Email = request.Email,
                Phone = request.Phone,
                Favorite = request.Favorite
            };

            dbContext.Contacts.Add(domainModelContact);
            await dbContext.SaveChangesAsync();

            return CreatedAtRoute("GetContactById",
                new { id = domainModelContact.Id },
                domainModelContact);
        }
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeleteContact(Guid id)
        {
            var contact = await dbContext.Contacts.FindAsync(id);
            if (contact is null)
                return NotFound();

            dbContext.Contacts.Remove(contact);
            await dbContext.SaveChangesAsync();
            return NoContent(); // 204
        }

    }
}
