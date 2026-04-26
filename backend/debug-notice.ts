
import { addNotice, getNotices } from './controller/noticeController';

const mockReq: any = {
    body: {
        reference_id: 'REF123',
        date: '2023-10-27',
        title: 'Test Notice',
        description: 'This is a test notice description.'
    },
    file: {
        path: 'uploads/notices/test-file.pdf',
        originalname: 'test-file.pdf'
    }
};

const mockRes: any = {
    json: (data: any) => console.log('✅ Response:', JSON.stringify(data, null, 2)),
    status: (code: number) => {
        console.log('⚠️ Status:', code);
        return mockRes;
    }
};

const run = async () => {
    try {
        console.log('--- Testing Add Notice ---');
        await addNotice(mockReq, mockRes);

        console.log('\n--- Testing Get Notices ---');
        await getNotices({} as any, mockRes);

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        process.exit();
    }
};

run();
