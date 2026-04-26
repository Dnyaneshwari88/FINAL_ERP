
import { getStudentDashboardStats } from './controller/studentDashboard';

const req: any = {};
const res: any = {
    json: (data: any) => console.log('✅ Response:', JSON.stringify(data, null, 2)),
    status: (code: number) => {
        console.log('⚠️ Status:', code);
        return res;
    }
};

const run = async () => {
    try {
        console.log('--- invoking getStudentDashboardStats ---');
        await getStudentDashboardStats(req, res);
    } catch (error) {
        console.error('❌ Uncaught Error:', error);
    } finally {
        // Keep alive for a moment if async operations needed
        setTimeout(() => process.exit(), 1000);
    }
};

run();
