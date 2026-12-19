function storage(){const api=globalThis.LOVAStorage;if(!api)throw new Error("تعذر تهيئة التخزين المحلي. أعد تحميل الصفحة.");return api}
export async function listLocalProjects(){const api=storage();await api.init();return (await api.getProjects()).map(p=>({...p,isCloud:false,storageMode:"local"})).sort((a,b)=>Date.parse(b.updatedAt||b.createdAt||0)-Date.parse(a.updatedAt||a.createdAt||0))}
export async function getLocalProject(id){return storage().getProject(id)}
export async function saveLocalProject(project){if(!project?.id)throw new Error("معرّف المشروع غير صالح.");const saved={...project,isCloud:false,storageMode:"local",updatedAt:new Date().toISOString()};await storage().saveProject(saved);return {...saved,savedLocally:true}}
export async function deleteLocalProject(id){return storage().deleteProject(id)}
export async function localStorageStatus(){return storage().status()}
