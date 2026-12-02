
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using API.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace API.Data
{
    public class Seed
    {
        public static async Task SeedUsers(UserManager<AppUser> userManager) //AppDbContext context
        {
            if (await userManager.Users.AnyAsync()) return;

            var memberData = await File.ReadAllTextAsync("Data/UserSeedData.json");
            var members = JsonSerializer.Deserialize<List<SeedUserDto>>(memberData);

            if (members == null)
            {
                Console.WriteLine("No members in seed data");
                return;
            }

            foreach(var member in members)
            {
                // using var hmac = new HMACSHA512();
                
                var user = new AppUser
                {
                  Id = member.Id,
                  Email = member.Email,
                  DisplayName = member.DisplayName,
                  ImageUrl = member.ImageUrl,
                //   PasswordHash = hmac.ComputeHash(Encoding.UTF8.GetBytes("Pa$$w0rd")),
                //   PasswordSalt = hmac.Key,
                UserName = member.Email,
                  Member = new Member
                  {
                      Id = member.Id,
                      DisplayName = member.DisplayName,
                      Description = member.Description,
                      DateOfBirth = member.DateOfBirth,
                      ImageUrl = member.ImageUrl,
                      Gender = member.Gender,
                      City = member.City,
                      Country = member.Country,
                      LastActive = member.LastActive,
                      Created = member.Created
                  } 
                };

                user.Member.Photos.Add(new Photo
                {
                    Url = member.ImageUrl!,
                    MemberId = member.Id
                });

                // context.Users.Add(user);

                var result = await userManager.CreateAsync(user, "Pa$$w0rd");
                if (!result.Succeeded)
                {
                    Console.WriteLine(result.Errors.FirstOrDefault()?.Description);
                }

                await userManager.AddToRoleAsync(user, "Member");
            }

            // await  context.SaveChangesAsync(); this parth we're gonna remove

            var admin = new AppUser
            {
                UserName = "admin@test.com",
                Email = "admin@test.com",
                DisplayName = "Admin"
            };

            await userManager.CreateAsync(admin, "Pa$$w0rd");
            foreach (var role in new[] { "Admin", "Moderator" })
            {
                await userManager.AddToRoleAsync(admin, role);
            }
        }
    }
}