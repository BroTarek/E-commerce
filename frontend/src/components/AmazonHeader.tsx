"use client"

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ShoppingCartIcon, MagnifyingGlassIcon, MapPinIcon, HeartIcon } from '@heroicons/react/24/outline';
import { useCategories } from '@/hooks/useCategories';
import { useAuth } from '@/hooks/useAuth';
import { useAppSelector } from '@/redux/store';
import { selectCartCount } from '@/redux/cartSlice';
import { toast } from 'react-toastify';

const AmazonHeader = () => {
    const router = useRouter();
    const pathname = usePathname();
    const { data: categories = [] } = useCategories();
    const { user, isLoggedIn, signOut } = useAuth();
    const cartCount = useAppSelector(selectCartCount);
    const [searchQuery, setSearchQuery] = useState('');
    const [category, setCategory] = useState('');

    // Keep the search box in sync with the URL on the results page
    const searchParams = useSearchParams();
    useEffect(() => {
        if (pathname === '/products') {
            setSearchQuery(searchParams.get('keyword') ?? '');
            setCategory(searchParams.get('category') ?? '');
        }
    }, [pathname, searchParams]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set('keyword', searchQuery.trim());
        if (category) params.set('category', category);
        router.push(`/products${params.toString() ? `?${params}` : ''}`);
    };

    const handleSignOut = () => {
        signOut();
        toast.info('Signed out');
        router.push('/home');
    };

    // The auth pages have their own minimal chrome
    if (pathname === '/login' || pathname === '/sign-up') return null;

    return (
        <header className="flex flex-col text-white font-sans sticky top-0 z-50">
            {/* Top Nav */}
            <div className="bg-[#131921] px-4 py-2 flex items-center gap-4 h-15">
                {/* Logo */}
                <Link href="/home" className="flex items-center p-2 border border-transparent hover:border-white rounded-sm transition-all h-full">
                    <span className="text-2xl font-bold italic">amazon<span className="text-[#FF9900]">clone</span></span>
                </Link>

                {/* Deliver To */}
                <div className="hidden lg:flex flex-col p-2 border border-transparent hover:border-white rounded-sm cursor-pointer whitespace-nowrap">
                    <span className="text-[#CCC] text-xs leading-tight ml-5">Deliver to</span>
                    <div className="flex items-center gap-1">
                        <MapPinIcon className="h-5 w-5" />
                        <span className="text-sm font-bold">Egypt</span>
                    </div>
                </div>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="flex flex-1 items-center h-10 group relative" role="search">
                    <select
                        aria-label="Search in category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="bg-[#f3f3f3] text-[#555] h-full px-2 rounded-l-md border-r border-gray-300 cursor-pointer hover:bg-[#dadada] text-sm outline-none max-w-[140px]"
                    >
                        <option value="">All</option>
                        {categories.map((cat) => (
                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                        ))}
                    </select>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search products"
                        aria-label="Search products"
                        className="flex-1 min-w-0 h-full px-4 outline-none text-black text-base bg-white"
                    />
                    <button type="submit" aria-label="Search" className="bg-[#FF9900] hover:bg-[#fa8200] h-full px-5 rounded-r-md flex items-center justify-center transition-colors">
                        <MagnifyingGlassIcon className="h-6 w-6 text-[#131921] font-bold" />
                    </button>
                </form>

                {/* Right Side */}
                <div className="flex items-center gap-1">
                    {/* Account */}
                    {isLoggedIn ? (
                        <div className="relative group">
                            <div className="flex flex-col p-2 border border-transparent group-hover:border-white rounded-sm cursor-pointer">
                                <span className="text-xs leading-tight">Hello, {user?.name?.split(' ')[0] ?? 'there'}</span>
                                <span className="text-sm font-bold">Account & Lists</span>
                            </div>
                            <div className="absolute right-0 top-full hidden group-hover:block bg-white text-[#0f1111] shadow-lg rounded-sm min-w-[180px] py-2 z-50">
                                <Link href="/wish-list" className="block px-4 py-1.5 text-sm hover:bg-gray-100 hover:text-[#C45500]">Your Wish List</Link>
                                <Link href="/cart" className="block px-4 py-1.5 text-sm hover:bg-gray-100 hover:text-[#C45500]">Your Cart</Link>
                                <button onClick={handleSignOut} className="block w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 hover:text-[#C45500]">Sign Out</button>
                            </div>
                        </div>
                    ) : (
                        <Link href="/login" className="flex flex-col p-2 border border-transparent hover:border-white rounded-sm">
                            <span className="text-xs leading-tight">Hello, sign in</span>
                            <span className="text-sm font-bold">Account & Lists</span>
                        </Link>
                    )}

                    {/* Wishlist */}
                    <Link href="/wish-list" className="hidden sm:flex flex-col items-center p-2 border border-transparent hover:border-white rounded-sm">
                        <HeartIcon className="h-6 w-6" />
                        <span className="text-xs font-bold">Wish List</span>
                    </Link>

                    {/* Cart */}
                    <Link href="/cart" className="flex items-end p-2 border border-transparent hover:border-white rounded-sm relative h-12">
                        <div className="relative">
                            <ShoppingCartIcon className="h-9 w-9" />
                            <span className="absolute -top-1 left-1/2 -translate-x-1/2 text-[#FF9900] font-bold text-base leading-none">
                                {cartCount}
                            </span>
                        </div>
                        <span className="text-sm font-bold pb-1">Cart</span>
                    </Link>
                </div>
            </div>

            {/* Bottom Nav: categories */}
            <nav className="bg-[#232F3E] px-4 py-1 flex items-center gap-1 text-sm font-medium overflow-x-auto no-scrollbar">
                <Link href="/products" className="p-2 border border-transparent hover:border-white rounded-sm whitespace-nowrap font-bold">All Products</Link>
                <Link href="/products?sort=-sold" className="p-2 border border-transparent hover:border-white rounded-sm whitespace-nowrap">Best Sellers</Link>
                {categories.map((cat) => (
                    <Link
                        key={cat._id}
                        href={`/products?category=${cat._id}`}
                        className="p-2 border border-transparent hover:border-white rounded-sm whitespace-nowrap"
                    >
                        {cat.name}
                    </Link>
                ))}
            </nav>
        </header>
    );
};

export default AmazonHeader;
