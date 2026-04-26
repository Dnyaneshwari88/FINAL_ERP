import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Upload } from 'lucide-react';

// Purchase Item Interface
interface PurchaseItem {
    id: number;
    purchaseId: string;
    itemName: string;
    quantity: number;
    purchaseDate: string;
    vendorName: string;
    totalCost: number;
    paymentMode: string;
    invoiceUpload: string;
    hostel: string;
}

// Dummy purchase data (duplicated from PurchaseDetail.tsx)
const dummyPurchaseData: PurchaseItem[] = [
    {
        id: 1,
        purchaseId: 'H165',
        itemName: 'Bedsheet',
        quantity: 200,
        purchaseDate: '15-09-2025',
        vendorName: 'Kaushal Enterprises',
        totalCost: 25000,
        paymentMode: 'Cheque',
        invoiceUpload: 'invoice.pdf',
        hostel: 'hostel1'
    },
    {
        id: 2,
        purchaseId: 'H166',
        itemName: 'Pillow',
        quantity: 150,
        purchaseDate: '10-09-2025',
        vendorName: 'ABC Suppliers',
        totalCost: 18000,
        paymentMode: 'Online',
        invoiceUpload: 'invoice2.pdf',
        hostel: 'hostel1'
    },
    {
        id: 3,
        purchaseId: 'F201',
        itemName: 'Study Table',
        quantity: 80,
        purchaseDate: '01-08-2025',
        vendorName: 'Furniture World',
        totalCost: 120000,
        paymentMode: 'Cheque',
        invoiceUpload: 'invoice3.pdf',
        hostel: 'hostel2'
    },
];

export default function PurchaseInfo() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [item, setItem] = useState<PurchaseItem | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        // Find the item by ID
        const foundItem = dummyPurchaseData.find(i => i.id === Number(id));
        setItem(foundItem || null);
    }, [id]);

    const handleEdit = () => {
        if (item) {
            // Navigate to AddPurchaseRecord with state for editing (assuming it supports it, or just navigate for now)
            // Note: AddPurchaseRecord might need updates to handle editing, but for now we just link it.
            navigate('/admin/inventory/purchase/add', { state: { item, isEdit: true } });
        }
    };

    const handleDelete = () => {
        console.log('Deleting item:', item);
        navigate('/admin/inventory/purchase');
    };

    if (!item) {
        return (
            <div>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <button
                        onClick={() => navigate('/admin/inventory/purchase')}
                        className="hover:text-blue-600 transition-colors"
                    >
                        Purchase Detail
                    </button>
                    <span>›</span>
                    <span className="text-gray-900 font-medium">Record Details</span>
                </div>
                <div className="text-center py-12">
                    <p className="text-gray-500">Record not found</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                <button
                    onClick={() => navigate('/admin/inventory/purchase')}
                    className="hover:text-blue-600 transition-colors"
                >
                    Purchase Detail
                </button>
                <span>›</span>
                <span className="text-gray-900 font-medium">Record Details</span>
            </div>

            {/* Item Details Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-start mb-6">
                    <h3 className="text-lg font-semibold">Purchase Record Details</h3>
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
                        <label className="text-sm text-gray-500 block mb-1">Purchase ID</label>
                        <p className="text-gray-900 font-medium">{item.purchaseId}</p>
                    </div>

                    <div>
                        <label className="text-sm text-gray-500 block mb-1">Hostel</label>
                        <p className="text-gray-900 font-medium">
                            {item.hostel === 'hostel1' ? 'Hostel 1' :
                                item.hostel === 'hostel2' ? 'Hostel 2' :
                                    item.hostel === 'hostel3' ? 'Hostel 3' : item.hostel}
                        </p>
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
                        <label className="text-sm text-gray-500 block mb-1">Purchase Date</label>
                        <p className="text-gray-900 font-medium">{item.purchaseDate}</p>
                    </div>

                    <div>
                        <label className="text-sm text-gray-500 block mb-1">Vendor Name</label>
                        <p className="text-gray-900 font-medium">{item.vendorName}</p>
                    </div>

                    <div>
                        <label className="text-sm text-gray-500 block mb-1">Total Cost</label>
                        <p className="text-gray-900 font-medium">{item.totalCost.toLocaleString()}</p>
                    </div>

                    <div>
                        <label className="text-sm text-gray-500 block mb-1">Payment Mode</label>
                        <p className="text-gray-900 font-medium">{item.paymentMode}</p>
                    </div>

                    <div className="md:col-span-2">
                        <label className="text-sm text-gray-500 block mb-1">Invoice</label>
                        <div className="flex items-center gap-2 text-blue-600">
                            <Upload size={16} />
                            <span className="underline cursor-pointer">{item.invoiceUpload}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Delete</h3>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to delete this purchase record? This action cannot be undone.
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
