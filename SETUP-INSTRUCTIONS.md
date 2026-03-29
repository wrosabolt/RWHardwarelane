# WayNueng Media Limited - B2B Catalog System

A comprehensive B2B multi-tenant application for managing hardware product catalogues, supplier-reseller relationships, and pricing.

## Features

### Super Admin Interface
- Create and manage Supplier and Reseller companies
- Add company admin users
- Add additional users to any company
- Full system oversight

### Supplier Company Interface
- Upload product catalogues via CSV
- Manage authorized reseller companies
- Set category-specific discount percentages for each reseller
- View catalogue statistics

### Reseller Company Interface
- Browse authorized supplier catalogues
- Build custom reseller catalogue from available products
- Set markup percentages per product
- Real-time pricing calculations with discount application
- Visual indicators for pricing above/below supplier RRP (green/red highlighting)

## Database Setup

1. Open your Supabase dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `database-setup.sql`
4. Execute the script

This will create:
- All necessary tables with proper relationships
- Row Level Security (RLS) policies
- Indexes for performance
- The super admin company

## Super Admin Setup

**IMPORTANT: Super admin accounts are hardcoded and can self-register!**

The following users are automatically recognized as super admins:

1. **Wayne Rosa** (wayne@therosahouse.com)
2. **Robert Goulter** (RobertGoulter@hotmail.com)

### How to Create Super Admin Accounts:

1. Visit the application login page
2. Click "Create Account"
3. Enter the exact full name: **"Wayne Rosa"** or **"Robert Goulter"** (case-insensitive)
4. Company name field can be anything (it will be ignored)
5. Enter the corresponding email address
6. Create a strong password (8+ chars, uppercase, lowercase, number, special character)
7. Confirm the password
8. Submit

The system will automatically:
- Assign you to the "WayNueng Media Limited" super admin company
- Grant you `is_company_admin = true` status
- Give you full super admin privileges

### First Login:

After signup, login with:
- **Company Name:** `WayNueng Media Limited`
- **Email:** Your registered email
- **Password:** Your chosen password

### Method 2: Using the Application (After first admin is created)

Once one super admin is set up and logged in, they can add the second admin through the UI.

## First Login Flow

1. Users receive their login credentials
2. On login, they must enter:
   - Company Name (exact match required, case-insensitive)
   - Email Address
   - Password
3. On first login, they are prompted to create a secure password
4. Password must be entered twice for confirmation
5. After setting password, they access their respective dashboard

**Important:** The company name must match exactly (case-insensitive) with the company they belong to. This adds an extra layer of security to ensure users can only access their assigned company.

## CSV Upload Format

The supplier CSV upload expects the following columns (from your sample file):

- Product Code
- Main APN
- Brand
- Description
- Category
- Cost Average
- Cost Latest
- Cost Buy
- Price Retail (RRP)
- Markup Retail

Additional columns from the CSV are supported but the above are the core fields used in the application.

## User Roles and Permissions

### Super Admin
- Full access to all companies and data
- Can create/delete companies
- Can add users to any company
- Can view all catalogues and transactions

### Supplier Company Admin
- Manage company users
- Upload/delete product catalogues
- Authorize/unauthorize reseller companies
- Set discount rules per reseller per category

### Supplier Company User
- View company catalogue
- View authorized resellers
- View discount rules

### Reseller Company Admin
- Manage company users
- Build/manage reseller catalogue
- Set pricing and markups

### Reseller Company User
- View available supplier catalogues (only from authorized suppliers)
- View company's reseller catalogue
- See discounts applicable to the company

## Security Features

- Row Level Security (RLS) enabled on all tables
- Users can only access data relevant to their company
- Discount percentages are only visible to supplier and authorized reseller
- Resellers can only see catalogues from suppliers who have authorized them
- Password requirements enforced on first login
- Email confirmation required (configurable in Supabase)

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Icons**: Lucide React

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Environment Variables

The following variables are already configured in `.env`:

- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key

## Important Notes

1. **Email Confirmation**: By default, Supabase requires email confirmation. For development, you can disable this in Supabase > Authentication > Settings > Email Auth > Disable email confirmations.

2. **Password Reset**: Users can reset their password through Supabase's built-in password reset flow.

3. **Data Isolation**: All data is properly isolated between companies through RLS policies. Users cannot access data from companies they don't belong to.

4. **Discount Visibility**: Discount percentages are only visible to:
   - The supplier company that set them
   - The specific reseller company they apply to
   - Super admins

5. **CSV Upload**: Uploading a new CSV replaces the entire catalogue for that supplier. Consider backing up data before major uploads.

6. **Pricing Calculations**:
   - Reseller Cost = Supplier RRP × (1 - Discount %)
   - Reseller Sell Price = Reseller Cost × (1 + Markup %)
   - Green highlight = Reseller price above supplier RRP
   - Red highlight = Reseller price below supplier RRP

## Support

For issues or questions, contact the R&W Hardwarelane system administrators.
