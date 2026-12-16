using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class User
{
    public int UserId { get; set; }

    public int RoleId { get; set; }

    public string Username { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string Password { get; set; } = null!;

    public string AccountType { get; set; } = "User";

    public string Status { get; set; } = null!;

    public DateTime? CreatedAt { get; set; }

    public virtual ICollection<AdFavorite> AdFavorites { get; set; } = new List<AdFavorite>();

    public virtual ICollection<Ad> Ads { get; set; } = new List<Ad>();

    public virtual ICollection<Business> Businesses { get; set; } = new List<Business>();

    public virtual ICollection<Comment> Comments { get; set; } = new List<Comment>();

    public virtual ICollection<Conversation> SellerConversations { get; set; } = new List<Conversation>();

    public virtual ICollection<Conversation> BuyerConversations { get; set; } = new List<Conversation>();

    public virtual ICollection<Follow> FollowFollowerUsers { get; set; } = new List<Follow>();

    public virtual ICollection<Follow> FollowFollowingUsers { get; set; } = new List<Follow>();

    public virtual ICollection<Message> Messages { get; set; } = new List<Message>();

    public virtual ICollection<News> News { get; set; } = new List<News>();

    public virtual ICollection<Notification> Notifications { get; set; } = new List<Notification>();

    public virtual ICollection<Rating> RatingUsers { get; set; } = new List<Rating>();

    public virtual ICollection<Rating> RatingRatedUsers { get; set; } = new List<Rating>();

    public virtual ICollection<Report> Reports { get; set; } = new List<Report>();

    public virtual ICollection<Request> Requests { get; set; } = new List<Request>();

    public virtual Role Role { get; set; } = null!;

    public virtual ICollection<SearchHistory> SearchHistories { get; set; } = new List<SearchHistory>();

    public virtual ICollection<Session> Sessions { get; set; } = new List<Session>();

    public virtual ICollection<Verification> Verifications { get; set; } = new List<Verification>();
    public virtual Profile? Profile { get; set; }
}
