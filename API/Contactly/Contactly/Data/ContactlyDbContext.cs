using Contactly.Models.Domain;
using Microsoft.EntityFrameworkCore;

namespace Contactly.Data
{
    public class ContactlyDbContext : DbContext
    {
        public ContactlyDbContext(DbContextOptions options) : base(options)
        {
        }

        protected ContactlyDbContext()
        {
        }

        public DbSet<Contact> Contacts { get; set; }
    }
}
