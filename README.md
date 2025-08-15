# LBC Product Catalog

A modern, responsive product catalog web application built with Next.js 14 and Supabase, featuring a public product catalog and an admin panel for product management.

## 🚀 Features

### Public Product Catalog

- **Responsive Design**: Mobile-first design that works on all devices
- **Product Grid**: Beautiful product cards with images, names, prices, and categories
- **Category Filtering**: Filter products by category
- **Search Functionality**: Search products by name with real-time results
- **Infinite Scroll**: Load more products as you scroll
- **Modern UI**: Clean, professional design with smooth animations

### Admin Panel

- **Secure Authentication**: Supabase Auth with email/password login
- **Product Management**: Add, edit, and delete products
- **Product Status Control**: Toggle products between active (public) and inactive (hidden) states
- **Image Upload**: Upload product images to Supabase Storage with WebP compression
- **Category Management**: Create, edit, and delete product categories
- **Status Filtering**: Filter products by status in admin panel
- **Responsive Admin Interface**: Full-featured admin dashboard

### Technical Features

- **Next.js 14**: Latest React framework with App Router
- **TypeScript**: Full type safety throughout the application
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Supabase Integration**: Real-time database, authentication, and storage
- **Row Level Security**: Secure data access with Supabase RLS policies
- **Optimized Images**: Next.js Image component with Supabase Storage support

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Icons**: Lucide React
- **Deployment**: Vercel (ready)

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (free tier available)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd lbc-product-catalog
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Get your project URL and anon key from Settings > API
3. Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 4. Set Up Database

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `database-setup.sql`
4. Run the SQL script

### 5. Set Up Storage

1. In your Supabase dashboard, go to Storage
2. Create a new bucket called `product-images`
3. Set the bucket to public
4. The SQL script will automatically set up the storage policies

### 6. Create Admin User

1. Go to Authentication > Users in your Supabase dashboard
2. Click "Add User" and create an admin account
3. Use this account to log into the admin panel

### 7. Run the Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
lbc-product-catalog/
├── app/                    # Next.js App Router
│   ├── admin/             # Admin pages
│   │   ├── login/         # Admin login
│   │   └── page.tsx       # Admin dashboard
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page (product catalog)
├── components/             # React components
│   ├── AdminHeader.tsx    # Admin panel header
│   ├── CategoryFilter.tsx # Product category filter
│   ├── CategoryManager.tsx # Category management
│   ├── Header.tsx         # Main site header
│   ├── LoadingSpinner.tsx # Loading component
│   ├── ProductCard.tsx    # Product display card
│   ├── ProductForm.tsx    # Product add/edit form
│   ├── ProductList.tsx    # Admin product list
│   └── SearchBox.tsx      # Product search
├── lib/                    # Utility libraries
│   └── supabase.ts        # Supabase client & types
├── database-setup.sql      # Database schema & setup
├── package.json            # Dependencies
├── tailwind.config.js      # Tailwind configuration
├── tsconfig.json          # TypeScript configuration
└── README.md              # This file
```

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### Tailwind CSS

The project uses Tailwind CSS with custom color schemes and animations. You can customize the design by modifying `tailwind.config.js`.

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Add your environment variables in Vercel
4. Deploy!

### Environment Variables in Vercel

Make sure to add the same environment variables in your Vercel project settings:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## 🔒 Security Features

- **Row Level Security (RLS)**: Database-level security policies
- **JWT Authentication**: Secure admin access
- **Protected Routes**: Admin routes require authentication
- **Input Validation**: Form validation and sanitization
- **Secure File Uploads**: Image uploads with proper policies
- **Product Visibility Control**: Public catalog only shows active products

## 📱 Responsive Design

The application is fully responsive and works on:

- Mobile devices (320px+)
- Tablets (768px+)
- Desktop computers (1024px+)
- Large screens (1280px+)

## 🎨 Customization

### Product Status Management

The system now includes a product status feature that allows admins to control product visibility:

- **Active Products**: Visible to customers in the public catalog
- **Inactive Products**: Hidden from public view but remain in admin panel
- **Status Toggle**: Easy switching between active/inactive states
- **Admin Filtering**: Filter products by status in admin dashboard
- **Public Safety**: Only active products appear in customer-facing pages

### Colors

Modify the color scheme in `tailwind.config.js`:

```javascript
colors: {
  primary: {
    50: '#eff6ff',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
  }
}
```

### Components

All components are modular and can be easily customized. Each component has its own file in the `components/` directory.

## 🐛 Troubleshooting

### Common Issues

1. **Supabase Connection Error**

   - Check your environment variables
   - Ensure your Supabase project is active
   - Verify your API keys are correct

2. **Image Upload Issues**

   - Check storage bucket permissions
   - Ensure storage policies are set correctly
   - Verify file size limits

3. **Authentication Problems**
   - Check if RLS policies are enabled
   - Verify user exists in Supabase Auth
   - Check browser console for errors

### Getting Help

- Check the browser console for error messages
- Verify your Supabase project settings
- Ensure all environment variables are set correctly

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Supabase](https://supabase.com/) - Backend as a service
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [Lucide](https://lucide.dev/) - Icon library

---

**Happy coding! 🎉**
