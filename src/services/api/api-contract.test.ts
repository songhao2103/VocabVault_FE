import { afterEach, describe, expect, it } from 'vitest'
import { configureApiContract, defaultApiContract, getApiContract } from './api-contract'

describe('default API contract', () => {
  it('unwraps envelopes only when a success flag is present', () => {
    expect(defaultApiContract.unwrap({ success: true, data: { id: 1 } })).toEqual({ id: 1 })
    expect(defaultApiContract.unwrap({ isSuccess: true, value: [1] })).toEqual([1])
    expect(defaultApiContract.unwrap({ data: 'not an envelope', other: 1 })).toEqual({
      data: 'not an envelope',
      other: 1,
    })
  })

  it('detects business errors inside 200 responses', () => {
    expect(
      defaultApiContract.detectBusinessError({ success: false, message: 'Hết hàng' }),
    ).toMatchObject({ message: 'Hết hàng' })
    expect(defaultApiContract.detectBusinessError({ success: true, data: 1 })).toBeNull()
  })

  it('unwraps the ApiResponse<T> success envelope', () => {
    expect(
      defaultApiContract.unwrap({ success: true, data: { id: 1 }, error: null, statusCode: 200 }),
    ).toEqual({ id: 1 })
    expect(
      defaultApiContract.unwrap({ success: true, data: null, error: null, statusCode: 200 }),
    ).toBeNull()
  })

  it('parses the ApiResponse failure envelope (error.code / message / details)', () => {
    const body = {
      success: false,
      data: null,
      error: {
        code: 'Validation.Failed',
        message: 'Dữ liệu không hợp lệ',
        details: { Email: ['Email không được để trống.'], Password: ['Tối thiểu 8 ký tự.'] },
      },
      statusCode: 400,
    }
    expect(defaultApiContract.parseError(body)).toEqual({
      message: 'Dữ liệu không hợp lệ',
      code: 'Validation.Failed',
      fieldErrors: { email: ['Email không được để trống.'], password: ['Tối thiểu 8 ký tự.'] },
      traceId: undefined,
      status: 400,
    })
    expect(defaultApiContract.detectBusinessError(body)).toMatchObject({
      code: 'Validation.Failed',
      status: 400,
    })
    expect(
      defaultApiContract.parseError({
        success: false,
        data: null,
        error: { code: 'Word.NotFound', message: 'Không tìm thấy', details: null },
        statusCode: 404,
      }),
    ).toMatchObject({ code: 'Word.NotFound', message: 'Không tìm thấy', fieldErrors: undefined })
  })

  it('parses ASP.NET ValidationProblemDetails with PascalCase keys', () => {
    const parsed = defaultApiContract.parseError({
      title: 'One or more validation errors occurred.',
      status: 400,
      traceId: '00-abc',
      errors: { Email: ['Email đã tồn tại'], 'Address.City': ['Bắt buộc'] },
    })
    expect(parsed).toEqual({
      message: 'One or more validation errors occurred.',
      code: undefined,
      traceId: '00-abc',
      fieldErrors: { email: ['Email đã tồn tại'], 'address.city': ['Bắt buộc'] },
      status: 400,
    })
  })

  it('parses FluentValidation-style error arrays and prefers `detail`', () => {
    const parsed = defaultApiContract.parseError({
      title: 'Bad Request',
      detail: 'Chi tiết',
      errors: [{ propertyName: 'UserName', errorMessage: 'Trùng' }],
    })
    expect(parsed.message).toBe('Chi tiết')
    expect(parsed.fieldErrors).toEqual({ userName: ['Trùng'] })
  })

  it('normalizes various paging shapes', () => {
    expect(
      defaultApiContract.toPagedResult({ items: [1, 2], totalCount: 12, page: 2, pageSize: 2 }),
    ).toEqual({
      items: [1, 2],
      totalCount: 12,
      page: 2,
      pageSize: 2,
      totalPages: 6,
    })
    expect(
      defaultApiContract.toPagedResult({ data: [1], total: 1, pageIndex: 0, pageSize: 10 }),
    ).toMatchObject({ page: 1, totalPages: 1 })
    expect(defaultApiContract.toPagedResult([1, 2, 3])).toMatchObject({
      totalCount: 3,
      totalPages: 1,
    })
  })

  it('serializes list params', () => {
    expect(
      defaultApiContract.serializeListParams({
        page: 1,
        pageSize: 20,
        search: 'an',
        sort: [
          { field: 'name', direction: 'asc' },
          { field: 'createdAt', direction: 'desc' },
        ],
        filters: { status: ['active', 'locked'], empty: '', roleId: 'r1' },
      }),
    ).toEqual({
      page: 1,
      pageSize: 20,
      search: 'an',
      orderBy: 'name asc,createdAt desc',
      status: ['active', 'locked'],
      roleId: 'r1',
    })
  })
})

describe('configureApiContract', () => {
  afterEach(() => configureApiContract({}))

  it('overrides parts of the contract', () => {
    configureApiContract({ unwrap: (body) => (body as { payload: unknown }).payload })
    expect(getApiContract().unwrap({ payload: 5 })).toBe(5)
    expect(getApiContract().parseError).toBe(defaultApiContract.parseError)
  })
})
