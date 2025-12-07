export default class ApiResponse<T> {
    status: number;
    body: T;
    mensaje: string;
}
