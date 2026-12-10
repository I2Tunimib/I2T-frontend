import styles from './TableHead.module.scss';

/**
 * Table head element.
 */
const TableHead = ({ children }: any) => (
  <thead id="thead" className={styles.TableHead}>
    {children}
  </thead>
);

export default TableHead;
