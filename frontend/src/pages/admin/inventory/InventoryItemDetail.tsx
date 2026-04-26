import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';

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

// Dummy inventory data (same as in InventoryDetail.tsx)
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

export default function InventoryItemDetail() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [item, setItem] = useState<InventoryItem | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        // Find the item by ID
        const foundItem = dummyInventoryData.find(i => i.id === Number(id));
        setItem(foundItem || null);
    }, [id]);

    const handleEdit = () => {
        if (item) {
            navigate('/admin/inventory/add', { state: { item, isEdit: true } });
        }
    };

    const handleDelete = () => {
        // In a real app, this would call an API to delete the item
        console.log('Deleting item:', item);
        navigate('/admin/inventory/detail');
    };

    if (!item) {
        return (
            <div>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <button
                        onClick={() => navigate('/admin/inventory/detail')}
                        className="hover:text-blue-600 transition-colors"
                    >
                        Inventory
                    </button>
                    <span>›</span>
                    <span className="text-gray-900 font-medium">Item Details</span>
                </div>
                <div className="text-center py-12">
                    <p className="text-gray-500">Item not found</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                <button
                    onClick={() => navigate('/admin/inventory/detail')}
                    className="hover:text-blue-600 transition-colors"
                >
                    Inventory
                </button>
                <span>›</span>
                <span className="text-gray-900 font-medium">Item Details</span>
            </div>

            {/* Item Details Card - Matching Audit Format */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-start mb-6">
                    <h3 className="text-lg font-semibold">Item Details</h3>
                    <div className="flex gap-2">
                        <Button
                            className="bg-purple-500 hover:bg-purple-600 text-white flex items-center gap-2"
                            onClick={handleEdit}
                        >
                            Edit <Pencil size={16} />
                        </Button>
                        <Button
                            variant="ghost"
                            className="text-red-500 hover:bg-red-50 hover:text-red-600"
                            onClick={() => setShowDeleteConfirm(true)}
                        >
                            <Trash2 size={20} />
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm text-gray-500 block mb-1">Item ID</label>
                        <p className="text-gray-900 font-medium">{item.itemId}</p>
                    </div>

                    <div>
                        <label className="text-sm text-gray-500 block mb-1">Item Name</label>
                        <p className="text-gray-900 font-medium">{item.itemName}</p>
                    </div>

                    <div>
                        <label className="text-sm text-gray-500 block mb-1">Quantity</label>
                        <p className="text-gray-900 font-medium">{item.quantity}</p>
                    </div>

                    <div>
                        <label className="text-sm text-gray-500 block mb-1">Category</label>
                        <p className="text-gray-900 font-medium">{item.category}</p>
                    </div>

                    <div>
                        <label className="text-sm text-gray-500 block mb-1">Purchase Date</label>
                        <p className="text-gray-900 font-medium">{item.purchaseDate}</p>
                    </div>

                    <div>
                        <label className="text-sm text-gray-500 block mb-1">Condition</label>
                        <p className="text-gray-900 font-medium">{item.condition}</p>
                    </div>

                    <div>
                        <label className="text-sm text-gray-500 block mb-1">Hostel</label>
                        <p className="text-gray-900 font-medium">
                            {item.hostel === 'hostel1' ? 'Hostel 1' :
                                item.hostel === 'hostel2' ? 'Hostel 2' :
                                    item.hostel === 'hostel3' ? 'Hostel 3' : item.hostel}
                        </p>
                    </div>

                    <div className="md:col-span-2">
                        <label className="text-sm text-gray-500 block mb-1">Remarks</label>
                        <p className="text-gray-900 font-medium">{item.remarks}</p>
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Delete</h3>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to delete this inventory item? This action cannot be undone.
                        </p>
                        <div className="flex items-center gap-3 justify-end">
                            <Button
                                onClick={() => setShowDeleteConfirm(false)}
                                variant="outline"
                                className="px-4 py-2"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleDelete}
                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2"
                            >
                                Delete
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
