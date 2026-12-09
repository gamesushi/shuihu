export const COLLECTION_ERA_STARTS=[-1000,500,1500,1900];
const searchable=text=>text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();

export function createCollectionIndex(personFor, namesFor, metaFor=()=>({})) {
  const records=new Map();
  let cached=null;
  function stats(key){
    if(!records.has(key)){
      const person=personFor(key),meta=metaFor(key);
      records.set(key,{tier:person.tier,
        group:meta.group||'',weapon:meta.weapon||'',
        // 排序维度：攻击力 / 防御力 / 攻击范围 / 热度 / 编号
        values:[meta.attack||0,meta.defense||0,meta.range||0,person.favourites??0,meta.id||0]});
    }
    return records.get(key);
  }
  return {
    stats,
    invalidate(key){records.delete(key);cached=null;},
    query(keys,favorites,{query='',group='',weapon='',tier=null,sort=-1,favoritesOnly=false,language='zh'}){
      query=searchable(query);
      const signature=JSON.stringify([query,group,weapon,tier,sort,favoritesOnly,language,favoritesOnly?favorites:null]);
      if(cached?.keys===keys&&cached.count===keys.length&&cached.signature===signature)return cached.result;
      const favored=favoritesOnly?new Set(favorites):null;
      const terms=query.split(/\s+/).filter(Boolean);
      const result=keys.filter(key=>{
        if(favored&&!favored.has(key))return false;
        const record=stats(key);
        if(tier!==null&&record.tier!==tier||group&&record.group!==group||weapon&&record.weapon!==weapon)return false;
        if(terms.length){
          if(record.language!==language){record.names=searchable(namesFor(personFor(key)).filter(Boolean).join(' '));record.language=language;}
          if(!terms.every(term=>record.names.includes(term)))return false;
        }
        return true;
      }).reverse();
      // 编号按小到大排列，其余数值按高到低排列
      if(sort>=0)result.sort((a,b)=>sort===4
        ?stats(a).values[sort]-stats(b).values[sort]
        :stats(b).values[sort]-stats(a).values[sort]);
      cached={keys,count:keys.length,signature,result};
      return result;
    },
  };
}
