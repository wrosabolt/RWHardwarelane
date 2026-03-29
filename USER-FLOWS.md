# R&W Hardwarelane - User Flows

## Super Admin Flow

### Initial Setup
1. Log in with:
   - Company Name: "R&W's Hardwarelane"
   - Email: wayne@therosahouse.com or RobertGoulter@hotmail.com
   - Password: (provided by system)
2. Set password on first login
3. See Super Admin Dashboard

### Creating a Supplier Company
1. Click "Add Company"
2. Enter company name
3. Select "Supplier" type
4. Enter admin name and email
5. Click "Create Company"
6. Admin receives email to set password

### Creating a Reseller Company
1. Click "Add Company"
2. Enter company name
3. Select "Reseller" type
4. Enter admin name and email
5. Click "Create Company"
6. Admin receives email to set password

### Adding Users to Existing Companies
1. Click "Add User"
2. Select company from dropdown
3. Enter user full name and email
4. Check "Company Admin" if needed
5. Click "Create User"
6. User receives email to set password

---

## Supplier Company Flow

### First Time Setup
1. Log in with:
   - Company Name: (provided by super admin)
   - Email: (your email address)
   - Password: (initial password, will be reset)
2. Set password on first login
3. See Supplier Dashboard

### Uploading Product Catalogue
1. Click "Upload CSV"
2. Select CSV file with products
3. Click "Upload"
4. System parses and imports products
5. See updated product count

### Authorizing a Reseller
1. Navigate to "Authorized Resellers" section
2. Click "Add Reseller"
3. Select reseller company from dropdown
4. Click "Authorize"
5. Reseller now has access to your catalogue

### Setting Discount Rules
1. Navigate to "Discount Rules" section
2. Click "Add Discount"
3. Select authorized reseller
4. Enter category name (e.g., "Welding Consumables")
5. Enter discount percentage (e.g., 10)
6. Click "Add Discount"
7. Repeat for different categories/percentages

**Example:**
- Acme Resellers: 10% discount on "Welding Consumables"
- Acme Resellers: 15% discount on "Welding Machines"
- Beta Resellers: 12% discount on "Welding Consumables"

### Managing Access
1. View all authorized resellers in list
2. Click trash icon to remove authorization
3. Reseller immediately loses access to catalogue

---

## Reseller Company Flow

### First Time Setup
1. Log in with:
   - Company Name: (provided by super admin)
   - Email: (your email address)
   - Password: (initial password, will be reset)
2. Set password on first login
3. See Reseller Dashboard

### Browsing Available Products
1. See "Available Supplier Products" section
2. View products from authorized suppliers only
3. Use search bar to find specific products
4. Use category filter to narrow results
5. See your discount percentage for each product

### Adding Products to Your Catalogue
1. Find desired product in available products
2. Click "Add" button
3. Modal opens showing:
   - Product details
   - Supplier RRP
   - Your discount percentage
   - Your cost after discount
4. Enter your markup percentage
5. See calculated sell price in real-time
6. See color indicator:
   - GREEN = Your price is above supplier RRP ✓
   - RED = Your price is below supplier RRP ⚠
7. Click "Add to Catalogue"

### Managing Your Catalogue
1. View "My Reseller Catalogue" section
2. See all products you've added
3. Each row shows:
   - Product name and code
   - Supplier name
   - Supplier RRP
   - Your markup percentage (editable)
   - Your sell price with color highlighting
4. Edit markup percentage directly in table
5. Price updates automatically
6. Click trash icon to remove product

### Pricing Strategy
**Example calculation:**
- Supplier RRP: $100.00
- Your Discount: 15%
- Your Cost: $85.00 ($100 × 0.85)
- Your Markup: 25%
- Your Sell Price: $106.25 ($85 × 1.25)
- Status: GREEN (above supplier RRP)

**Another example:**
- Supplier RRP: $50.00
- Your Discount: 10%
- Your Cost: $45.00
- Your Markup: 5%
- Your Sell Price: $47.25
- Status: RED (below supplier RRP)

---

## Common Scenarios

### Scenario 1: New Supplier Joins
1. Super admin creates supplier company
2. Supplier admin logs in and sets password
3. Supplier uploads CSV catalogue
4. Supplier authorizes reseller companies
5. Supplier sets discount rules per category
6. Resellers can now see products and add to their catalogues

### Scenario 2: Changing Discount Rates
1. Supplier navigates to Discount Rules
2. Clicks delete on existing rule
3. Clicks "Add Discount"
4. Enters same reseller and category with new percentage
5. Reseller sees updated discount immediately
6. Reseller catalogue prices update automatically if product is already added

### Scenario 3: Removing Reseller Access
1. Supplier navigates to Authorized Resellers
2. Clicks delete on reseller
3. Authorization removed immediately
4. Reseller can no longer see supplier's catalogue
5. Reseller's existing catalogue items from that supplier remain

### Scenario 4: Adding Company Users
**By Company Admin:**
1. Company admin navigates to company settings
2. Clicks "Add User"
3. Enters user details
4. User receives email
5. User logs in and sets password
6. User has same access level as other non-admin users

**By Super Admin:**
1. Super admin clicks "Add User"
2. Selects company from dropdown
3. Enters user details
4. Optionally marks as company admin
5. User receives email and sets password

### Scenario 5: Testing Different Company Interfaces (Super Admin)
1. Super admin can test supplier interface by:
   - Creating a test supplier company
   - Adding themselves as a user to that company
   - Logging out and back in as that company user
2. Same process for testing reseller interface
3. Or super admin can use "Choose company" feature if implemented

---

## Key Business Rules

1. **Authorization Required**: Resellers can ONLY see catalogues from suppliers who have explicitly authorized them

2. **Discount Visibility**: Discount percentages are ONLY visible to:
   - The supplier who set them
   - The specific reseller they apply to
   - Super admins

3. **Category-Specific Discounts**: Each supplier can set different discount percentages for different categories, per reseller

4. **Pricing Freedom**: Resellers can set any markup percentage they want, but the system will warn (red) if final price is below supplier RRP

5. **CSV Upload**: Uploading a new CSV replaces the entire existing catalogue for that supplier

6. **Data Isolation**: Users can ONLY access data for their own company (except super admins)

7. **Company Admin Rights**:
   - Can add/remove users in their company
   - Cannot modify other companies
   - Cannot change discount rules (supplier only) or pricing (reseller only)

8. **First Login**: ALL users must set a password on first login with confirmation field
