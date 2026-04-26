import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Search, Filter, Download } from 'lucide-react';
import { getAllHostels, Hostel } from '@/services/hostelService';

// Inventory Item Interface
interface InventoryItem {
    id: number;
    itemId: string;
    itemName: string;
    quantity: number;
    category: string;
    purchaseDate: string;
    condition: string;
    remarks: string;
    hostel: string;
}

// Dummy inventory data
const dummyInventoryData: InventoryItem[] = [
    {
        id: 1,
        itemId: 'H165',
        itemName: 'Bedsheet',
        quantity: 200,
        category: 'Bedding',
        purchaseDate: '15-09-2025',
        condition: 'New',
        remarks: '-',
        hostel: 'hostel1'
    },
    {
        id: 2,
        itemId: 'H166',
        itemName: 'Pillow',
        quantity: 150,
        category: 'Bedding',
        purchaseDate: '10-09-2025',
        condition: 'New',
        remarks: '-',
        hostel: 'hostel1'
    },
    {
        id: 3,
        itemId: 'F201',
        itemName: 'Study Table',
        quantity: 80,
        category: 'Furniture',
        purchaseDate: '01-08-2025',
        condition: 'Good',
        remarks: '-',
        hostel: 'hostel2'
    },
    {
        id: 4,
        itemId: 'M101',
        itemName: 'Bucket',
        quantity: 30,
        category: 'Miscellaneous',
        purchaseDate: '20-07-2025',
        condition: 'New',
        remarks: '-',
        hostel: 'hostel1'
    },
];

export default function InventoryDetail() {
    const navigate = useNavigate();
    const [selectedHostel, setSelectedHostel] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState('');
    const [data] = useState<InventoryItem[]>(dummyInventoryData);
    const [hostels, setHostels] = useState<Hostel[]>([]);

    useEffect(() => {
        getAllHostels().then((data) => {
            if (Array.isArray(data)) setHostels(data);
        }).catch(() => {});
    }, []);



    // Filter by hostel and search
    const filteredData = useMemo(() => {
        let filteredItems = data;

        if (selectedHostel) {
            filteredItems = filteredItems.filter(item => item.hostel === selectedHostel);
        }

        if (searchQuery) {
            filteredItems = filteredItems.filter(item =>
                item.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.itemId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.category.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        return filteredItems;
    }, [selectedHostel, searchQuery, data]);

    // Calculate category counts
    const totalItems = filteredData.reduce((sum, item) => sum + item.quantity, 0);
    const beddingCount = filteredData
        .filter(item => item.category === 'Bedding')
        .reduce((sum, item) => sum + item.quantity, 0);
    const furnitureCount = filteredData
        .filter(item => item.category === 'Furniture')
        .reduce((sum, item) => sum + item.quantity, 0);
    const miscellaneousCount = filteredData
        .filter(item => item.category === 'Miscellaneous')
        .reduce((sum, item) => sum + item.quantity, 0);

    return (
        <div className="space-y-6">
            {/* Hostel Filter */}
            <div className="w-64">
                <Select value={selectedHostel} onValueChange={setSelectedHostel}>
                    <SelectTrigger className="w-full bg-white border-2 border-gray-300 text-gray-700 font-medium rounded-lg shadow-sm">
                        <SelectValue placeholder="Hostel name" />
                    </SelectTrigger>
                    <SelectContent>
                        {hostels.map((h) => (
                            <SelectItem key={h.id} value={String(h.id)}>{h.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Category Cards */}
            <div className="grid grid-cols-4 gap-6">
                {/* Total Item */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-sm font-medium text-gray-600 mb-2">Total Item</h3>
                    <p className="text-3xl font-bold text-blue-600">{totalItems}</p>
                </div>

                {/* Bedding */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-sm font-medium text-gray-600 mb-2">Bedding</h3>
                    <p className="text-3xl font-bold text-blue-600">{beddingCount}</p>
                </div>

                {/* Furniture */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-sm font-medium text-gray-600 mb-2">Furniture</h3>
                    <p className="text-3xl font-bold text-blue-600">{furnitureCount}</p>
                </div>

                {/* Miscellaneous */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-sm font-medium text-gray-600 mb-2">Miscellaneous</h3>
                    <p className="text-3xl font-bold text-blue-600">{miscellaneousCount}</p>
                </div>
            </div>

            {/* Search and Actions */}
            <div className="flex items-center gap-3 mb-4 mt-6">
                <div className="flex-1 relative">
                    <Input
                        placeholder="Search by Item / Item id / Category"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                </div>

                <Button variant="outline" className="flex items-center gap-2">
                    <Filter size={18} />
                </Button>

                <Button
                    className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors flex items-center gap-2"
                    onClick={() => navigate('/admin/inventory/add')}
                >
                    Add New Item <span className="text-xl">+</span>
                </Button>

                <Button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                    <Download size={18} /> Download Excel
                </Button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="bg-purple-50 border-b border-purple-200">
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">SR NO</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ITEM ID</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ITEM NAME</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">QUANTITY</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">CATEGORY</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">PURCHASE DATE</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">CONDITION</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">REMARKS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                                    No inventory items found
                                </td>
                            </tr>
                        ) : (
                            filteredData.map((item, index) => (
                                <tr
                                    key={item.id}
                                    onClick={() => navigate(`/admin/inventory/item/${item.id}`)}
                                    className="border-b border-gray-100 hover:bg-purple-50 transition-colors cursor-pointer"
                                >
                                    <td className="px-4 py-3 text-sm text-gray-600">{index + 1}.</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{item.itemId}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{item.itemName}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{item.quantity}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{item.category}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{item.purchaseDate}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{item.condition}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{item.remarks}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
